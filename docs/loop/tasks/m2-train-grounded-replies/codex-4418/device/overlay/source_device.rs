use crate::{
    cuda_driver::{CudaContext, CudaFunction, CudaStream, LaunchConfig, PushKernelArg},
    fail, Result,
};
use std::sync::Arc;

pub const BANKS: usize = 8;
pub const SLOTS: usize = 4096;
pub const WEIGHT_WORDS: usize = BANKS * SLOTS;
pub const INACTIVE: u16 = u16::MAX;
const CANDIDATE_WORDS: usize = BANKS + 3;
pub const ELECTION_WORDS: usize = 7;
pub const FIT_WORDS: usize = ELECTION_WORDS + 5 + 2 * BANKS;
const MAX_PREFIX_IDS: usize = 2048;
const MAX_ROWS: usize = 4096;
const MAX_EVENTS: usize = 16_384;
const MAX_SCORE_WORDS: usize = 8 * 1024 * 1024;

const CUBIN: &[u8] = include_bytes!(env!("SOURCE_ENTRY_CUBIN"));
pub const CUBIN_SHA: &str = env!("SOURCE_ENTRY_CUBIN_SHA");

fn check(ok: bool, why: &str) -> Result<()> {
    if ok {
        Ok(())
    } else {
        Err(fail(why))
    }
}

#[derive(Clone, Copy, Debug)]
pub struct Candidate {
    pub slots: [u16; BANKS],
    pub address: [u16; 3],
}

#[derive(Clone, Copy, Debug)]
pub struct Event {
    pub row: usize,
    pub gold: usize,
}

#[derive(Debug)]
pub struct Read {
    pub scores: Vec<i32>,
    pub elections: Vec<i32>,
}

#[derive(Debug)]
pub struct Fit {
    pub scores: Vec<i32>,
    pub trace: Vec<i32>,
    pub weights: Vec<i16>,
}

struct PackedRows {
    candidates: Vec<u16>,
    rows: Vec<u32>,
}

impl PackedRows {
    fn new(rows: &[Vec<Candidate>]) -> Result<Self> {
        check((1..=MAX_ROWS).contains(&rows.len()), "invalid batch extent")?;
        let mut packed = Self {
            candidates: Vec::new(),
            rows: Vec::with_capacity(rows.len() * 2),
        };
        let mut offset = 0usize;
        for row in rows {
            check(
                (1..=MAX_PREFIX_IDS + 1).contains(&row.len()),
                "invalid candidate extent",
            )?;
            packed
                .rows
                .extend([u32::try_from(offset)?, u32::try_from(row.len())?]);
            let (no_source, sources) = row.split_last().ok_or("missing NoSource")?;
            check(no_source.address == [INACTIVE; 3], "misplaced NoSource")?;
            let mut previous = None;
            let mut occurrences = [0u16; SLOTS];
            for candidate in sources {
                let [position, id, ordinal] = candidate.address;
                check(
                    usize::from(position) < MAX_PREFIX_IDS
                        && (2..SLOTS).contains(&usize::from(id))
                        && previous.is_none_or(|prev| position == prev + 1),
                    "invalid original candidate position or token ID",
                )?;
                let count = &mut occurrences[usize::from(id)];
                check(
                    ordinal == *count,
                    "original source occurrence ordinal differs",
                )?;
                *count += 1;
                previous = Some(position);
            }
            for candidate in row {
                check(
                    candidate
                        .slots
                        .iter()
                        .all(|slot| *slot == INACTIVE || usize::from(*slot) < SLOTS),
                    "local slot is outside its bank",
                )?;
                packed.candidates.extend(candidate.slots);
                packed.candidates.extend(candidate.address);
            }
            offset += row.len();
        }
        Ok(packed)
    }

    fn events(&self, events: &[Event]) -> Result<(Vec<u32>, usize)> {
        check(
            (1..=MAX_EVENTS).contains(&events.len()),
            "invalid event extent",
        )?;
        let mut packed = Vec::with_capacity(events.len() * 3);
        let mut score_offset = 0usize;
        for event in events {
            check(event.row < self.rows.len() / 2, "event row out of bounds")?;
            let count = self.rows[2 * event.row + 1] as usize;
            check(
                count > 1 && event.gold < count,
                "fit event needs gold and a distinct rival",
            )?;
            packed.extend([
                u32::try_from(event.row)?,
                u32::try_from(event.gold)?,
                u32::try_from(score_offset)?,
            ]);
            score_offset += count;
            check(score_offset <= MAX_SCORE_WORDS, "fit score tape too large")?;
        }
        Ok((packed, score_offset))
    }
}

fn grid(blocks: usize) -> Result<LaunchConfig> {
    Ok(LaunchConfig {
        grid_dim: (u32::try_from(blocks)?, 1, 1),
        block_dim: (128, 1, 1),
        shared_mem_bytes: 0,
    })
}

pub struct SourceEntryGpu {
    stream: Arc<CudaStream>,
    evaluate: CudaFunction,
    fit: CudaFunction,
}

impl SourceEntryGpu {
    pub fn new(ctx: &Arc<CudaContext>, uuid: [u8; 16]) -> Result<Self> {
        let (name, device_uuid, sm) = ctx.identity()?;
        check(
            name == "NVIDIA GeForce RTX 4090" && sm == (8, 9) && device_uuid == uuid,
            "unexpected physical CUDA device",
        )?;
        let module = ctx.load_cubin(CUBIN)?;
        Ok(Self {
            stream: ctx.default_stream(),
            evaluate: module.load_function("source_entry_evaluate")?,
            fit: module.load_function("source_entry_fit")?,
        })
    }

    pub fn evaluate(&self, weights: &[i16; WEIGHT_WORDS], rows: &[Vec<Candidate>]) -> Result<Read> {
        let packed = PackedRows::new(rows)?;
        let candidates = self.stream.clone_htod(&packed.candidates)?;
        let bounds = self.stream.clone_htod(&packed.rows)?;
        let device_weights = self.stream.clone_htod(weights)?;
        let mut scores = self
            .stream
            .alloc_zeros::<i32>(packed.candidates.len() / CANDIDATE_WORDS)?;
        let mut elections = self
            .stream
            .alloc_zeros::<i32>(rows.len() * ELECTION_WORDS)?;
        let mut args = self.stream.launch_builder(&self.evaluate);
        args.arg(&candidates)
            .arg(&bounds)
            .arg(&device_weights)
            .arg(&mut scores)
            .arg(&mut elections);
        // SAFETY: PackedRows validates each row extent and slot. The buffers are
        // sized to the fixed SM89 kernel ABI and outlive the synchronous launch.
        unsafe { args.launch(grid(rows.len())?)? };
        Ok(Read {
            scores: self.stream.clone_dtoh(&scores)?,
            elections: self.stream.clone_dtoh(&elections)?,
        })
    }

    pub fn fit(
        &self,
        weights: &[i16; WEIGHT_WORDS],
        rows: &[Vec<Candidate>],
        events: &[Event],
    ) -> Result<Fit> {
        let packed = PackedRows::new(rows)?;
        let (packed_events, score_words) = packed.events(events)?;
        let candidates = self.stream.clone_htod(&packed.candidates)?;
        let bounds = self.stream.clone_htod(&packed.rows)?;
        let event_words = self.stream.clone_htod(&packed_events)?;
        let event_count = u32::try_from(events.len())?;
        let mut device_weights = self.stream.clone_htod(weights)?;
        let mut scores = self.stream.alloc_zeros::<i32>(score_words)?;
        let mut trace = self.stream.alloc_zeros::<i32>(events.len() * FIT_WORDS)?;
        let mut args = self.stream.launch_builder(&self.fit);
        args.arg(&candidates)
            .arg(&bounds)
            .arg(&event_words)
            .arg(&event_count)
            .arg(&mut device_weights)
            .arg(&mut scores)
            .arg(&mut trace);
        // SAFETY: PackedRows validates candidate, event and output bounds.
        // Exactly one synchronous block serializes training order.
        unsafe { args.launch(grid(1)?)? };
        Ok(Fit {
            scores: self.stream.clone_dtoh(&scores)?,
            trace: self.stream.clone_dtoh(&trace)?,
            weights: self.stream.clone_dtoh(&device_weights)?,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pack_preserves_causal_positions_repeated_ids_and_the_sentinel() -> Result<()> {
        let mut row = vec![
            Candidate {
                slots: [4; BANKS],
                address: [9, 10, 0],
            },
            Candidate {
                slots: [7; BANKS],
                address: [10, 10, 1],
            },
            Candidate {
                slots: [INACTIVE; BANKS],
                address: [INACTIVE; 3],
            },
        ];
        let packed = PackedRows::new(&[row.clone()])?;
        assert_eq!(packed.rows, [0, 3]);
        assert_eq!(packed.candidates[8..11], [9, 10, 0]);
        assert_eq!(packed.candidates[19..22], [10, 10, 1]);
        assert_eq!(packed.candidates[30..33], [INACTIVE; 3]);
        let events = [Event { row: 0, gold: 2 }, Event { row: 0, gold: 1 }];
        assert_eq!(packed.events(&events)?, (vec![0, 2, 0, 0, 1, 3], 6));
        row[1].address[2] = 0;
        assert!(PackedRows::new(&[row.clone()]).is_err());
        row[1].address[2] = 1;
        row[1].slots[2] = 4096;
        assert!(PackedRows::new(&[row]).is_err());
        assert!(packed.events(&[Event { row: 0, gold: 3 }]).is_err());
        Ok(())
    }
}
