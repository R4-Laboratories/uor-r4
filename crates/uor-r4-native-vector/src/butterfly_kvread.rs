//! The in-context associative read of `UORBFY04` (claude-457, D94): pure integer pieces.
//!
//! Each function here is one step of the read, written so a CUDA port can mirror it line by
//! line. Rounding everywhere is `(acc + 2^(s-1)) >> s` on i64 (arithmetic shift, half rounds
//! toward +inf), the convention of `head_dot_q15` in `butterfly_rotor_v4.rs`.

use crate::butterfly_rotor::ACT_CLAMP;

/// Width of the query and key vectors.
pub const KV_KEY_DIM: usize = 64;
/// Number of entries the read selects.
pub const KV_TOP_K: usize = 8;
/// Q15 one, the sum the sparsemax weights target.
pub const KV_ONE_Q15: i64 = 1 << 15;
/// Total right shift of a score: Q15 plus 3.
pub const KV_SCORE_SHIFT: u32 = 15 + 3;

#[inline(always)]
fn round_shift_i64(acc: i64, shift: u32) -> i64 {
    (acc + (1i64 << (shift - 1))) >> shift
}

/// Floor division toward minus infinity, `d > 0`.
#[inline(always)]
pub fn kv_floor_div(n: i64, d: i64) -> i64 {
    debug_assert!(d > 0);
    let q = n / d;
    if (n % d != 0) && (n < 0) {
        q - 1
    } else {
        q
    }
}

/// Score of one entry: `clamp_i32((sum_{d<64} q[d]*c[d] + 2^17) >> 18)`, the sum in i64.
pub fn kv_score(q: &[i32; KV_KEY_DIM], c: &[i32; KV_KEY_DIM]) -> i32 {
    let mut acc = 0i64;
    for d in 0..KV_KEY_DIM {
        acc += i64::from(q[d]) * i64::from(c[d]);
    }
    round_shift_i64(acc, KV_SCORE_SHIFT).clamp(i64::from(i32::MIN), i64::from(i32::MAX)) as i32
}

/// The top `min(K, scores.len())` entries by score, descending; ties go to the lower index.
/// Returns `(index, score)` pairs in that order.
pub fn kv_top_k(scores: &[i32]) -> Vec<(usize, i32)> {
    let mut picked: Vec<(usize, i32)> = Vec::with_capacity(KV_TOP_K);
    for (j, &s) in scores.iter().enumerate() {
        // Insert after every entry with score >= s (lower index wins a tie).
        let pos = picked
            .iter()
            .position(|&(_, ps)| ps < s)
            .unwrap_or(picked.len());
        if pos < KV_TOP_K {
            picked.insert(pos, (j, s));
            picked.truncate(KV_TOP_K);
        }
    }
    picked
}

/// Exact integer sparsemax in Q15 over scores `z` sorted descending (as `kv_top_k` returns).
///
/// Finds the largest `k` in `1..=z.len()` with `ONE + k*z_k > sum_{i<=k} z_i` (i64), sets
/// `tau = floor_div(sum_{i<=k} z_i - ONE, k)` and returns `p_i = max(z_i - tau, 0)` and `k`.
/// Because `tau` is floored, `sum p` lies in `ONE ..= ONE + k - 1` (exactly `ONE` when `k`
/// divides `sum - ONE`); weights are never negative and are non-zero only on the first `k`.
pub fn kv_sparsemax(z: &[i32]) -> (Vec<i32>, usize) {
    if z.is_empty() {
        return (Vec::new(), 0);
    }
    let mut support = 1usize;
    let mut support_sum = i64::from(z[0]);
    let mut running = 0i64;
    for (i, &zi) in z.iter().enumerate() {
        let k = (i + 1) as i64;
        running += i64::from(zi);
        if KV_ONE_Q15 + k * i64::from(zi) > running {
            support = i + 1;
            support_sum = running;
        }
    }
    let tau = kv_floor_div(support_sum - KV_ONE_Q15, support as i64);
    let p = z
        .iter()
        .map(|&zi| (i64::from(zi) - tau).max(0) as i32)
        .collect();
    (p, support)
}

/// Readout: `r[d] = clamp_act((sum_i p_i * u_i[d] + 2^14) >> 15)`, the sum in i64.
pub fn kv_combine(p: &[i32], values: &[&[i32]], out: &mut [i32]) {
    for (d, o) in out.iter_mut().enumerate() {
        let mut acc = 0i64;
        for (&pi, u) in p.iter().zip(values) {
            acc += i64::from(pi) * i64::from(u[d]);
        }
        *o = round_shift_i64(acc, 15).clamp(-i64::from(ACT_CLAMP), i64::from(ACT_CLAMP)) as i32;
    }
}

/// Residual add: `x[d] = clamp_act(x[d] + ((o_gain_q12[d] * r[d] + 2^11) >> 12))`.
pub fn kv_residual_add(x: &mut [i32], o_gain_q12: &[i16], r: &[i32]) {
    for ((xd, &g), &rd) in x.iter_mut().zip(o_gain_q12).zip(r) {
        let add = round_shift_i64(i64::from(g) * i64::from(rd), 12);
        *xd = (i64::from(*xd) + add).clamp(-i64::from(ACT_CLAMP), i64::from(ACT_CLAMP)) as i32;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check_invariants(z: &[i32]) {
        let (p, k) = kv_sparsemax(z);
        assert!(p.iter().all(|&w| w >= 0));
        let sum: i64 = p.iter().map(|&w| i64::from(w)).sum();
        assert!(
            sum >= KV_ONE_Q15 && sum <= KV_ONE_Q15 + k as i64 - 1,
            "{z:?} {p:?} {k}"
        );
        assert!(p[k..].iter().all(|&w| w == 0));
    }

    #[test]
    fn kv_sparsemax_all_equal_splits_evenly() {
        let (p, k) = kv_sparsemax(&[1000; 8]);
        assert_eq!(k, 8);
        assert_eq!(p, vec![4096; 8]);
        // Three equal: tau = floor((3000 - 32768) / 3) = -9923 (floored), p = 10923 each.
        let (p, k) = kv_sparsemax(&[1000, 1000, 1000]);
        assert_eq!((p, k), (vec![10923; 3], 3));
        check_invariants(&[1000, 1000, 1000]);
    }

    #[test]
    fn kv_sparsemax_one_dominant_takes_all() {
        let (p, k) = kv_sparsemax(&[100_000, 10, 5]);
        assert_eq!(k, 1);
        assert_eq!(p, vec![32768, 0, 0]);
        // Two near the top: 40000 and 30000; k = 2, tau = floor((70000-32768)/2) = 18616.
        let (p, k) = kv_sparsemax(&[40_000, 30_000, -50_000]);
        assert_eq!((p, k), (vec![21384, 11384, 0], 2));
    }

    #[test]
    fn kv_sparsemax_ties_and_invariants() {
        for z in [
            vec![5, 5, 5, 5, 5, 5, 5],
            vec![32768, 0],
            vec![-7, -7, -9, -100_000],
            vec![i32::MAX, i32::MAX, i32::MIN],
            vec![0],
        ] {
            check_invariants(&z);
        }
        assert_eq!(kv_floor_div(-7, 2), -4);
        assert_eq!(kv_floor_div(7, 2), 3);
        assert_eq!(kv_floor_div(-8, 2), -4);
    }

    #[test]
    fn kv_top_k_orders_descending_with_lower_index_on_ties() {
        let s = [3, 9, 9, 1, 7, 9, 2, 8, 8, 0, 5];
        let top = kv_top_k(&s);
        let idx: Vec<usize> = top.iter().map(|&(j, _)| j).collect();
        assert_eq!(idx, vec![1, 2, 5, 7, 8, 4, 10, 0]);
        assert_eq!(kv_top_k(&[4, 4]), vec![(0, 4), (1, 4)]);
    }

    #[test]
    fn kv_score_combine_and_add_round_as_documented() {
        let q = [1i32 << 15; KV_KEY_DIM];
        let c = [1i32 << 9; KV_KEY_DIM];
        // 64 * 2^24 = 2^30, >> 18 = 2^12.
        assert_eq!(kv_score(&q, &c), 4096);
        let u0 = [100i32, -3];
        let u1 = [-100i32, 3];
        let mut r = [0i32; 2];
        kv_combine(&[16384, 16384], &[&u0, &u1], &mut r);
        assert_eq!(r, [0, 0]);
        kv_combine(&[32768, 0], &[&u0, &u1], &mut r);
        assert_eq!(r, [100, -3]);
        let mut x = [10i32, ACT_CLAMP];
        kv_residual_add(&mut x, &[0, 4096], &r);
        assert_eq!(x, [10, ACT_CLAMP - 3]);
        let mut x = [10i32, 0];
        kv_residual_add(&mut x, &[2048, 0], &[3, 0]);
        // (2048*3 + 2048) >> 12 = 2.
        assert_eq!(x, [12, 0]);
    }
}
