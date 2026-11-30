//! Finite shared-writer capacity certificates for D85-Joint.
//! No model training, reader, fallback, or change to the ordinary client.
//! For fixed native carry/prior rows, all decisions constrain ONE signed bank.
//! An unsatisfied bounded search is not an impossibility certificate.
#![forbid(unsafe_code)]

use std::{collections::BTreeMap, error::Error, fs, path::Path};
use serde::Deserialize;
use uor_r4_integer::discrete_d11::native_occurrence::{
    lexical::{Carry, Weights, SCORE_UNIT_Q48, STATE_BYTES, WEIGHT_WORDS},
    lexical_commit::LexicalHead,
};

const VOCAB: usize = 4096;
const MAX_ROWS: usize = 141;
const MAX_PASSES: usize = 16;
const LOW: i64 = i16::MIN as i64;
const HIGH: i64 = i16::MAX as i64;
type Roots = [u8; 4];
type Bank = [i16; WEIGHT_WORDS];
type Terms = Vec<(u16, i8)>;

#[derive(Clone, Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct Row {
    carry: u16,
    target: u16,
    priors: Vec<u64>, // Original IDs, including unused BOS at zero.
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct Bound {
    terms: Terms,
    minimum: i64,
    row: usize,
    rival: u16,
}

#[derive(Debug)]
enum Outcome {
    Witness(Bank),
    Impossible { first: Bound, opposite: Option<Bound> },
    Inconclusive,
}

fn checked_roster(roots: &[Roots], rows: &[Row]) {
    assert_eq!(roots.len(), VOCAB);
    assert!(roots.iter().flatten().all(|&r| r < 16));
    assert!(!rows.is_empty() && rows.len() <= MAX_ROWS);
    for row in rows {
        assert!((1..VOCAB).contains(&usize::from(row.target)));
        assert_eq!(row.priors.len(), VOCAB);
        assert!(row.priors.iter().all(|&p| p <= 1u64 << 48));
    }
}

// Exact ceil for signed integers. Lower original ID wins ties.
fn required(prior_target: u64, prior_rival: u64, target: u16, rival: u16) -> i64 {
    let x = prior_rival as i64 - prior_target as i64 + i64::from(target > rival);
    x.div_euclid(SCORE_UNIT_Q48) + i64::from(x.rem_euclid(SCORE_UNIT_Q48) != 0)
}

fn difference(a: [u16; 4], b: [u16; 4]) -> Terms {
    let mut terms = BTreeMap::<u16, i8>::new();
    for x in a { *terms.entry(x).or_default() += 1; }
    for x in b { *terms.entry(x).or_default() -= 1; }
    terms.into_iter().filter(|&(_, n)| n != 0).collect()
}

fn constraints(roots: &[Roots], rows: &[Row]) -> Vec<Bound> {
    checked_roster(roots, rows);
    let mut strongest = BTreeMap::<Terms, Bound>::new();
    for (index, row) in rows.iter().enumerate() {
        let carry = Carry::from_packed(row.carry);
        let a = carry.addresses(roots[row.target as usize]).expect("valid native roots");
        for rival in 1..VOCAB as u16 {
            if rival == row.target { continue; }
            let b = carry.addresses(roots[rival as usize]).expect("valid native roots");
            let terms = difference(a, b);
            let minimum = required(row.priors[row.target as usize], row.priors[rival as usize],
                                   row.target, rival);
            let bound = Bound { terms: terms.clone(), minimum, row: index, rival };
            strongest.entry(terms).and_modify(|old| {
                if minimum > old.minimum { *old = bound.clone(); }
            }).or_insert(bound);
        }
    }
    strongest.into_values().collect()
}

fn evaluate(terms: &Terms, bank: &Bank) -> i64 {
    terms.iter().map(|&(i, c)| i64::from(bank[i as usize]) * i64::from(c)).sum()
}

fn ceiling(terms: &Terms) -> i64 {
    terms.iter().map(|&(_, c)| i64::from(c) * if c > 0 { HIGH } else { LOW }).sum()
}

fn encoded(bank: &Bank) -> [u8; STATE_BYTES] {
    let mut bytes = [0; STATE_BYTES];
    bytes[..8].copy_from_slice(b"UORLEX01");
    for (slot, value) in bytes[8..].chunks_exact_mut(2).zip(bank) {
        slot.copy_from_slice(&value.to_le_bytes());
    }
    bytes
}

// Recheck the witness with the served operator, not the constraint algebra.
// Exact original-ID election includes EOS (1); BOS (0) is excluded.
fn winners(roots: &[Roots], rows: &[Row], bank: &Bank) -> Vec<u16> {
    let weights = Weights::from_le_bytes(&encoded(bank)).expect("native signed word layout");
    rows.iter().map(|row| {
        let carry = Carry::from_packed(row.carry);
        let mut best = (i64::MIN, 0u16);
        for id in 1..VOCAB as u16 {
            let score = weights.score_q48(&carry, roots[id as usize], row.priors[id as usize])
                .expect("validated Q48 input");
            if score > best.0 { best = (score, id); }
        }
        best.1
    }).collect()
}

fn solve(roots: &[Roots], rows: &[Row]) -> Outcome {
    let bounds = constraints(roots, rows);
    let index: BTreeMap<_, _> = bounds.iter().map(|b| (b.terms.clone(), b)).collect();
    for b in &bounds {
        if b.minimum > ceiling(&b.terms) {
            return Outcome::Impossible { first: b.clone(), opposite: None };
        }
        let negative: Terms = b.terms.iter().map(|&(i,c)| (i,-c)).collect();
        if let Some(other) = index.get(&negative) {
            if b.minimum + other.minimum > 0 {
                return Outcome::Impossible { first: b.clone(), opposite: Some((**other).clone()) };
            }
        }
    }
    // Deterministic bounded construction, NOT a complete feasibility solver.
    // Repair a violated sparse inequality by moving only its physical words.
    // For this snapped writer each coefficient is -1 or +1.
    let mut bank = [0i16; WEIGHT_WORDS];
    for _ in 0..MAX_PASSES {
        let mut changed = false;
        for b in &bounds {
            let mut need = b.minimum - evaluate(&b.terms, &bank);
            if need <= 0 { continue; }
            for &(slot, c) in &b.terms {
                let x = i64::from(bank[slot as usize]);
                let room = if c > 0 { HIGH - x } else { x - LOW };
                let n = need.min(room);
                if n > 0 {
                    bank[slot as usize] = (x + i64::from(c) * n) as i16;
                    need -= n;
                    changed = true;
                }
                if need == 0 { break; }
            }
        }
        if bounds.iter().all(|b| evaluate(&b.terms, &bank) >= b.minimum) {
            let expected: Vec<_> = rows.iter().map(|r| r.target).collect();
            assert_eq!(winners(roots, rows, &bank), expected, "served election disagrees");
            return Outcome::Witness(bank);
        }
        if !changed { break; }
    }
    Outcome::Inconclusive
}

fn fixture(carry: u16, target: u16) -> Row {
    let mut priors = vec![0; VOCAB];
    priors[1] = 64 * SCORE_UNIT_Q48 as u64;
    priors[2] = priors[1];
    Row { carry, target, priors }
}

fn fixture_roots() -> Vec<Roots> {
    let mut roots = vec![[0; 4]; VOCAB];
    roots[2] = [1, 0, 0, 0];
    roots
}

#[test]
fn opposed_continue_and_eos_can_share_one_bank_when_native_state_differs() {
    let roots = fixture_roots();
    let rows = [fixture(0, 1), fixture(1, 2)];
    let Outcome::Witness(bank) = solve(&roots, &rows) else {
        panic!("expected a constructive joint witness");
    };
    assert_eq!(winners(&roots, &rows, &bank), [1, 2]);
    assert_eq!(winners(&roots, &rows, &[0; WEIGHT_WORDS]), [1, 1]);
    // Check actual bound writer serialization and wrong-state/tamper refusals.
    let identity = [17u8; 32]; // fixture identity, not a saved-model digest
    let image = LexicalHead::encode_bound(identity, false, &bank);
    assert!(LexicalHead::bind(&image, &identity).is_ok());
    assert!(LexicalHead::bind(&image, &[18; 32]).is_err());
    let reloaded = Weights::from_le_bytes(&image[32..32+STATE_BYTES]).expect("bound payload");
    assert_eq!(reloaded.to_le_bytes(), encoded(&bank));
    let mut bad = image;
    bad[40] ^= 1;
    assert!(LexicalHead::bind(&bad, &identity).is_err());
}

#[test]
fn independently_satisfiable_rows_are_not_a_joint_witness() {
    let roots = fixture_roots();
    let rows = [fixture(0, 1), fixture(0, 2)]; // planted state alias
    assert!(matches!(solve(&roots, &rows[..1]), Outcome::Witness(_)));
    assert!(matches!(solve(&roots, &rows[1..]), Outcome::Witness(_)));
    let Outcome::Impossible { first, opposite: Some(other) } = solve(&roots, &rows) else {
        panic!("opposed inequalities must be certified");
    };
    assert_eq!(first.terms, other.terms.iter().map(|&(i,c)| (i,-c)).collect::<Terms>());
    assert!(first.minimum + other.minimum > 0);
    assert_ne!(first.row, other.row);
}

#[test]
fn geometry_alias_with_equal_prior_cannot_override_original_id_tie() {
    let mut roots = fixture_roots();
    roots[2] = roots[1];
    let Outcome::Impossible { first, opposite: None } = solve(&roots, &[fixture(0,2)]) else {
        panic!("identical address with losing tie cannot be repaired by writer words");
    };
    assert!(first.terms.is_empty());
    assert_eq!(first.minimum, 1);
    assert_eq!(first.rival, 1);
}

#[test]
fn signed_rounding_and_bos_exclusion_are_exact() {
    let u = SCORE_UNIT_Q48 as u64;
    assert_eq!(required(u, u, 2, 1), 1);
    assert_eq!(required(u, u, 1, 2), 0);
    assert_eq!(required(u + 1, u, 2, 1), 0);
    assert_eq!(required(2*u, u, 1, 2), -1);
    let mut row = fixture(0, 1);
    row.priors[0] = 1u64 << 48;
    assert_eq!(winners(&fixture_roots(), &[row], &[0; WEIGHT_WORDS]), [1]);
}

// Deliberately ignored: never implicitly read saved or sealed model data.
// The packet must be an already-exposed fixed-state diagnostic, reviewed
// separately. It is not train/serve parity, actual generation, or model FIT.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Packet {
    schema: String,
    artifact_sha256: String,
    tokenizer_sha256: String,
    roots: Vec<Roots>,
    rows: Vec<Row>,
}

#[test]
#[ignore = "requires explicit previously exposed full-prior packet; not a milestone evaluation"]
fn supplied_fixed_state_packet() -> Result<(), Box<dyn Error>> {
    let path = std::env::var_os("D85_JOINT_PACKET").ok_or("D85_JOINT_PACKET is required")?;
    let path = Path::new(&path);
    if fs::metadata(path)?.len() > 32 * 1024 * 1024 { return Err("packet exceeds 32 MiB".into()); }
    let bytes = fs::read(path)?;
    let packet: Packet = serde_json::from_slice(&bytes)?;
    assert_eq!(packet.schema, "d85-joint-fixed-state-v1");
    for digest in [&packet.artifact_sha256, &packet.tokenizer_sha256] {
        assert_eq!(digest.len(), 64);
        assert!(digest.bytes().all(|b| b.is_ascii_hexdigit()));
    }
    // Digests here are labels; caller must independently authenticate packet bytes.
    let rows = &packet.rows;
    let roots = &packet.roots;
    checked_roster(roots, rows);
    let n = rows.len() * (VOCAB - 2);
    let outcome = solve(roots, rows);
    let verdict = match &outcome {
        Outcome::Witness(bank) => serde_json::json!({"status":"WITNESS","words":bank.as_slice(),"winners":winners(roots,rows,bank)}),
        Outcome::Impossible { first, opposite } => {
            let bound = |b: &Bound| serde_json::json!({"row":b.row,"rival":b.rival,"minimum":b.minimum,"terms":b.terms,"box_max":ceiling(&b.terms)});
            serde_json::json!({"status":"IMPOSSIBLE_FIXED_STATE","first":bound(first),"opposite":opposite.as_ref().map(bound)})
        }
        Outcome::Inconclusive => serde_json::json!({"status":"INCONCLUSIVE","max_passes":MAX_PASSES}),
    };
    println!("{}",serde_json::json!({"artifact_sha256":packet.artifact_sha256,"tokenizer_sha256":packet.tokenizer_sha256,
        "rows":rows.len(),"comparisons":n,"verdict":verdict,"scope":"fixed carries, fixed priors, canonical target IDs, one snapped bank"}));
    Ok(())
}


// Consume the EXACT already-exposed 4420 prior export instead of inventing a
// new corpus or requiring another GPU pass. Masked/base carry only: source
// conditioning changes the effective carry and is outside this adapter.
#[derive(Deserialize)]
struct ArchivedRow {
    split: String,
    id: String,
    offset: usize,
    target: u16,
    carry: u16,
    prefix_sha256: String,
    prior_winner: u16,
    prior_winner_mass_q48: u64,
    prior_ties: usize,
}

const PRIOR_MANIFEST: &str =
    "769913cadf7460194a7e1859d3f289605571ccfed2ec7eb8a8c10ac978afb4c3";
const PRIOR_ARTIFACT: &str =
    "e0ffbba19deb34df085d002c1062dd43e88adf98a2aac6aa81d469ab98507776";
const PRIOR_TOKENIZER: &str =
    "a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377";

fn digest(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    hex::encode(Sha256::digest(bytes))
}

fn archived_member(root: &Path, manifest: &str, name: &str, limit: usize)
    -> Result<Vec<u8>, Box<dyn Error>>
{
    let mut hits = manifest.lines().filter_map(|line| line.split_once("  "))
        .filter(|(_, member)| *member == name);
    let (expected, _) = hits.next().ok_or("member missing from pinned manifest")?;
    assert!(hits.next().is_none(), "duplicate pinned member");
    let path = root.join(name); // name is a fixed literal, not manifest-controlled
    if fs::metadata(&path)?.len() > limit as u64 { return Err("member too large".into()); }
    let bytes = fs::read(path)?;
    assert_eq!(digest(&bytes), expected, "archive member differs");
    Ok(bytes)
}

#[test]
#[ignore = "reads explicitly supplied, already-opened 4420 fit-only prior archive"]
fn archived_4420_masked_joint_witness() -> Result<(), Box<dyn Error>> {
    let directory = std::env::var_os("D85_4420_PRIOR_DIR").ok_or("D85_4420_PRIOR_DIR is required")?;
    let root = Path::new(&directory);
    let manifest_path = root.join("members.sha256");
    if fs::metadata(&manifest_path)?.len() > 8192 { return Err("manifest too large".into()); }
    let manifest = fs::read(&manifest_path)?;
    assert_eq!(digest(&manifest), PRIOR_MANIFEST);
    let manifest = std::str::from_utf8(&manifest)?;
    let raw_roots = archived_member(root, manifest, "roots.bin", 4 * VOCAB)?;
    let raw_prior = archived_member(root, manifest, "prior-q48-le.bin", MAX_ROWS * (VOCAB - 1) * 8)?;
    let index = archived_member(root, manifest, "rows.jsonl", 512 * 1024)?;
    assert_eq!(raw_roots.len(), 4 * VOCAB);
    assert_eq!(raw_prior.len(), MAX_ROWS * (VOCAB - 1) * 8);
    let roots: Vec<Roots> = raw_roots.chunks_exact(4)
        .map(|x| [x[0],x[1],x[2],x[3]]).collect();
    let index: Vec<ArchivedRow> = std::str::from_utf8(&index)?.lines()
        .map(serde_json::from_str).collect::<Result<_,_>>()?;
    assert_eq!(index.len(), MAX_ROWS);
    let mut offsets = BTreeMap::<&str, usize>::new();
    let mut eos = 0;
    let mut rows = Vec::with_capacity(MAX_ROWS);
    for (meta, bytes) in index.iter().zip(raw_prior.chunks_exact((VOCAB - 1) * 8)) {
        assert_eq!(meta.split, "fit");
        assert_eq!(meta.prefix_sha256.len(),64);
        assert!(meta.prefix_sha256.bytes().all(|b| b.is_ascii_hexdigit()));
        let next = offsets.entry(&meta.id).or_default();
        assert_eq!(meta.offset, *next);
        *next += 1;
        eos += usize::from(meta.target == 1);
        let mut priors = Vec::with_capacity(VOCAB);
        priors.push(0);
        for word in bytes.chunks_exact(8) {
            priors.push(u64::from_le_bytes(word.try_into()?));
        }
        let mut winner = 1usize;
        for i in 2..VOCAB {
            if priors[i] > priors[winner] { winner = i; }
        }
        assert_eq!(winner, usize::from(meta.prior_winner));
        assert_eq!(priors[winner], meta.prior_winner_mass_q48);
        assert_eq!(priors[1..].iter().filter(|&&p|p==priors[winner]).count(), meta.prior_ties);
        rows.push(Row { carry:meta.carry, target:meta.target, priors });
    }
    assert_eq!(offsets.len(),8);
    assert_eq!(eos,8);
    checked_roster(&roots,&rows);
    let bound_json = |b: &Bound| serde_json::json!({
        "row":b.row,"case_id":index[b.row].id,"offset":index[b.row].offset,
        "prefix_sha256":index[b.row].prefix_sha256,"target":rows[b.row].target,
        "rival":b.rival,"minimum":b.minimum,"terms":b.terms,"box_max":ceiling(&b.terms)
    });
    let result = match solve(&roots, &rows) {
        Outcome::Witness(bank) => {
            let ids = winners(&roots,&rows,&bank);
            serde_json::json!({"status":"WITNESS","words":bank.as_slice(),"winners":ids})
        }
        Outcome::Impossible { first, opposite } => serde_json::json!({
            "status":"IMPOSSIBLE_FIXED_STATE","first":bound_json(&first),
            "opposite":opposite.as_ref().map(bound_json)
        }),
        Outcome::Inconclusive => serde_json::json!({"status":"INCONCLUSIVE","max_passes":MAX_PASSES})
    };
    println!("{}", serde_json::json!({
        "schema":"d85-joint-4420-masked-certificate-v1",
        "artifact_sha256":PRIOR_ARTIFACT,"tokenizer_sha256":PRIOR_TOKENIZER,
        "prior_manifest_sha256":PRIOR_MANIFEST,"rows":rows.len(),"eos_targets":eos,
        "comparisons":rows.len()*(VOCAB-2),"verdict":result,
        "scope":"canonical original IDs; unchanged prior and base carry; one shared signed bank; no autonomous generation"
    }));
    Ok(())
}
