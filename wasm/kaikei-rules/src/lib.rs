//! Kaikei accounting rules kernel (AWAI-4770, restricted-wasm-v1).
//!
//! Pure deterministic mirror of semantic/model/kaikei-rules.mts and the scalar
//! accounting invariants in aiueos/kaikei_journal.cljk, src/kaikei/core.cljk,
//! and semantic/session.mts. no_std, core only, zero dependencies, zero I/O,
//! clock, env, or allocation, so the wasm32-unknown-unknown module has zero
//! imports and zero ambient WASI authority.
#![cfg_attr(not(test), no_std)]

#[cfg(not(test))]
#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    loop {}
}

const MAX_AMOUNT_MINOR: i64 = 900_000_000_000_000;

const ERR_EMPTY: i32 = 1;
const ERR_ODD_BUFFER: i32 = 2;
const ERR_NEGATIVE: i32 = 4;
const ERR_ZERO_LINE: i32 = 8;
const ERR_BOTH_SIDES: i32 = 16;
const ERR_UNBALANCED: i32 = 32;

const LINE_ERR_MASK: i32 = ERR_ODD_BUFFER | ERR_NEGATIVE | ERR_ZERO_LINE | ERR_BOTH_SIDES;

const JOURNAL_DRAFT: i32 = 0;
const JOURNAL_POSTED: i32 = 1;
const JOURNAL_REVERSED: i32 = 2;
const JOURNAL_REVERSAL: i32 = 3;

const ACTION_POST: i32 = 0;
const ACTION_REVERSE: i32 = 1;
const ACTION_DELETE: i32 = 2;

const TRANSITION_PROCEED: i32 = 0;
const TRANSITION_DELETE_FORBIDDEN: i32 = 1;
const TRANSITION_ALREADY_REVERSED: i32 = 2;
const TRANSITION_INVALID: i32 = 3;

const APPROVAL_PENDING: i32 = 0;

const APPROVAL_PROCEED: i32 = 0;
const APPROVAL_HUMAN_REQUIRED: i32 = 1;
const APPROVAL_NOT_PENDING: i32 = 2;
const APPROVAL_REAUTH_REQUIRED: i32 = 3;
const APPROVAL_MAKER_APPROVER: i32 = 4;

fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

fn days_in_month(year: i32, month: i32) -> i32 {
    match month {
        2 => {
            if is_leap_year(year) {
                29
            } else {
                28
            }
        }
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    }
}

fn is_valid_yyyymmdd(date: i32) -> bool {
    if date <= 0 {
        return false;
    }
    let year = date / 10000;
    let month = (date / 100) % 100;
    let day = date % 100;
    (1..=9999).contains(&year)
        && (1..=12).contains(&month)
        && day >= 1
        && day <= days_in_month(year, month)
}

fn days_from_civil(date: i32) -> i64 {
    let dt = i64::from(date);
    let y0 = dt / 10000;
    let m = (dt / 100) - 100 * y0;
    let d = dt - 100 * (dt / 100);
    let y = if m <= 2 { y0 - 1 } else { y0 };
    let era = y / 400;
    let yoe = y - era * 400;
    let mp = if m > 2 { m - 3 } else { m + 9 };
    let doy = (153 * mp + 2) / 5 + (d - 1);
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146097 + doe - 719468
}

#[no_mangle]
pub extern "C" fn account_class_valid(class_code: i32) -> i32 {
    (1..=14).contains(&class_code) as i32
}

#[no_mangle]
pub extern "C" fn normal_sign(class_code: i32) -> i32 {
    if !(1..=14).contains(&class_code) {
        0
    } else if class_code <= 3 {
        1
    } else if class_code <= 6 || class_code == 7 || class_code == 10 || class_code == 12 {
        -1
    } else {
        1
    }
}

#[no_mangle]
pub extern "C" fn account_normal_side_ok(class_code: i32, normal_side_code: i32) -> i32 {
    (account_class_valid(class_code) == 1 && normal_sign(class_code) == normal_side_code) as i32
}

#[no_mangle]
pub extern "C" fn journal_amount_valid(amount_minor: i64) -> i32 {
    (amount_minor > 0) as i32
}

#[no_mangle]
pub extern "C" fn amount_in_bounds(amount_minor: i64) -> i32 {
    (-MAX_AMOUNT_MINOR..=MAX_AMOUNT_MINOR).contains(&amount_minor) as i32
}

#[no_mangle]
pub extern "C" fn journal_line_flags(debit: i64, credit: i64) -> i32 {
    if debit < 0 || credit < 0 {
        ERR_NEGATIVE
    } else if debit == 0 && credit == 0 {
        ERR_ZERO_LINE
    } else if debit > 0 && credit > 0 {
        ERR_BOTH_SIDES
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn journal_totals_flags(
    line_count: i32,
    line_error_mask: i32,
    total_debit: i64,
    total_credit: i64,
) -> i32 {
    if line_count <= 0 {
        return ERR_EMPTY;
    }
    let mut flags = line_error_mask & LINE_ERR_MASK;
    if total_debit < 0 || total_credit < 0 {
        flags |= ERR_NEGATIVE;
    }
    if total_debit != total_credit {
        flags |= ERR_UNBALANCED;
    }
    flags
}

#[no_mangle]
pub extern "C" fn journal_entry_balanced(
    line_count: i32,
    line_error_mask: i32,
    total_debit: i64,
    total_credit: i64,
) -> i32 {
    (journal_totals_flags(line_count, line_error_mask, total_debit, total_credit) == 0) as i32
}

#[no_mangle]
pub extern "C" fn journal_imbalance(total_debit: i64, total_credit: i64) -> i64 {
    total_debit.saturating_sub(total_credit)
}

#[no_mangle]
pub extern "C" fn trial_balance_parity(
    total_debit: i64,
    total_credit: i64,
    unclassified_count: i32,
) -> i32 {
    (total_debit >= 0 && total_credit >= 0 && total_debit == total_credit && unclassified_count == 0)
        as i32
}

#[no_mangle]
pub extern "C" fn fiscal_year_match(
    entry_fiscal_year: i32,
    ledger_fiscal_year: i32,
    entry_date_yyyymmdd: i32,
) -> i32 {
    ((1900..=9999).contains(&ledger_fiscal_year)
        && entry_fiscal_year == ledger_fiscal_year
        && is_valid_yyyymmdd(entry_date_yyyymmdd)) as i32
}

#[no_mangle]
pub extern "C" fn period_in_range(date_yyyymmdd: i32, from_yyyymmdd: i32, to_yyyymmdd: i32) -> i32 {
    (from_yyyymmdd >= 0
        && to_yyyymmdd >= from_yyyymmdd
        && date_yyyymmdd >= from_yyyymmdd
        && date_yyyymmdd <= to_yyyymmdd) as i32
}

#[no_mangle]
pub extern "C" fn journal_status_transition(current_status: i32, action_kind: i32) -> i32 {
    match (current_status, action_kind) {
        (JOURNAL_DRAFT, ACTION_POST) => TRANSITION_PROCEED,
        (JOURNAL_POSTED, ACTION_REVERSE) => TRANSITION_PROCEED,
        (JOURNAL_REVERSED, ACTION_REVERSE) => TRANSITION_ALREADY_REVERSED,
        (JOURNAL_DRAFT, ACTION_DELETE) => TRANSITION_PROCEED,
        (JOURNAL_POSTED | JOURNAL_REVERSED | JOURNAL_REVERSAL, ACTION_DELETE) => {
            TRANSITION_DELETE_FORBIDDEN
        }
        _ => TRANSITION_INVALID,
    }
}

#[no_mangle]
pub extern "C" fn approval_status_transition(
    current_status: i32,
    actor_is_human: i32,
    maker_is_same_human: i32,
    requires_reauth: i32,
    reauth_verified: i32,
) -> i32 {
    if actor_is_human == 0 {
        APPROVAL_HUMAN_REQUIRED
    } else if current_status != APPROVAL_PENDING {
        APPROVAL_NOT_PENDING
    } else if requires_reauth != 0 && reauth_verified == 0 {
        APPROVAL_REAUTH_REQUIRED
    } else if maker_is_same_human != 0 {
        APPROVAL_MAKER_APPROVER
    } else {
        APPROVAL_PROCEED
    }
}

#[no_mangle]
pub extern "C" fn next_sequence(stored_seq: i32) -> i32 {
    if stored_seq < 0 {
        0
    } else {
        stored_seq.saturating_add(1)
    }
}

#[no_mangle]
pub extern "C" fn consumption_rate_bps(date_yyyymmdd: i32, tax_kind: i32) -> i32 {
    if !(0..=2).contains(&tax_kind) || date_yyyymmdd < 20140401 {
        -1
    } else if date_yyyymmdd < 20191001 {
        800
    } else if tax_kind == 0 || tax_kind == 2 {
        if tax_kind == 0 {
            1000
        } else {
            800
        }
    } else if date_yyyymmdd < 20270401 {
        800
    } else {
        -1
    }
}

#[no_mangle]
pub extern "C" fn deduction_percent(date_yyyymmdd: i32, qualified: i32) -> i32 {
    if qualified != 0 || date_yyyymmdd < 20231001 {
        100
    } else if date_yyyymmdd < 20261001 {
        80
    } else if date_yyyymmdd < 20281001 {
        70
    } else if date_yyyymmdd < 20301001 {
        50
    } else if date_yyyymmdd < 20311001 {
        30
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn tax_for_base(base_minor: i64, rate_bps: i32, mode: i32, rounding: i32) -> i64 {
    if mode == 2 || !(0..=1).contains(&mode) || !(0..=2).contains(&rounding) {
        return 0;
    }
    if rate_bps <= 0 || rate_bps > 10000 {
        return 0;
    }
    let rate = rate_bps as u64;
    let d = if mode == 0 { 10000u64 } else { 10000u64 + rate };
    let m = base_minor.unsigned_abs();
    let a = m / d;
    let b = m % d;
    let rem_num = b * rate;
    let q = rem_num / d;
    let r = rem_num % d;
    let rounded_rem = match rounding {
        0 => q,
        1 => {
            if r * 2 >= d {
                q + 1
            } else {
                q
            }
        }
        _ => {
            if r > 0 {
                q + 1
            } else {
                q
            }
        }
    };
    let v = a.saturating_mul(rate).saturating_add(rounded_rem);
    if base_minor < 0 {
        let min_abs = (i64::MAX as u64) + 1;
        if v >= min_abs {
            i64::MIN
        } else {
            -(v as i64)
        }
    } else if v >= i64::MAX as u64 {
        i64::MAX
    } else {
        v as i64
    }
}

#[no_mangle]
pub extern "C" fn days_between(from_yyyymmdd: i32, to_yyyymmdd: i32) -> i32 {
    let diff = days_from_civil(to_yyyymmdd) - days_from_civil(from_yyyymmdd);
    if diff < i64::from(i32::MIN) {
        i32::MIN
    } else if diff > i64::from(i32::MAX) {
        i32::MAX
    } else {
        diff as i32
    }
}

#[no_mangle]
pub extern "C" fn aging_bucket(due_yyyymmdd: i32, as_of_yyyymmdd: i32) -> i32 {
    let late = days_between(due_yyyymmdd, as_of_yyyymmdd);
    if late <= 0 {
        0
    } else if late <= 30 {
        1
    } else if late <= 60 {
        2
    } else if late <= 90 {
        3
    } else {
        4
    }
}

#[no_mangle]
pub extern "C" fn payment_kind(due_minor: i64, received_minor: i64, max_fee_minor: i64) -> i32 {
    if due_minor <= 0 || received_minor <= 0 {
        0
    } else if due_minor == received_minor {
        1
    } else if received_minor > due_minor {
        4
    } else if due_minor.saturating_sub(received_minor) <= max_fee_minor {
        2
    } else {
        3
    }
}

#[no_mangle]
pub extern "C" fn match_level(payment_kind_code: i32, has_ref: i32, name_match_code: i32) -> i32 {
    if !(1..=4).contains(&payment_kind_code) {
        0
    } else if payment_kind_code == 3 || payment_kind_code == 4 {
        if has_ref == 1 || name_match_code >= 2 {
            1
        } else {
            0
        }
    } else if has_ref == 1 || name_match_code >= 2 {
        3
    } else if name_match_code == 1 {
        2
    } else {
        1
    }
}

#[no_mangle]
pub extern "C" fn registration_format_ok(
    char_count: i32,
    first_code_point: i32,
    digit_count: i32,
) -> i32 {
    (char_count == 14 && first_code_point == 84 && digit_count == 13) as i32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn t_account_class_and_normal_side() {
        assert_eq!(account_class_valid(0), 0);
        assert_eq!(account_class_valid(1), 1);
        assert_eq!(account_class_valid(14), 1);
        assert_eq!(account_class_valid(15), 0);
        assert_eq!(normal_sign(0), 0);
        assert_eq!(normal_sign(1), 1);
        assert_eq!(normal_sign(3), 1);
        assert_eq!(normal_sign(4), -1);
        assert_eq!(normal_sign(6), -1);
        assert_eq!(normal_sign(7), -1);
        assert_eq!(normal_sign(8), 1);
        assert_eq!(normal_sign(9), 1);
        assert_eq!(normal_sign(10), -1);
        assert_eq!(normal_sign(11), 1);
        assert_eq!(normal_sign(12), -1);
        assert_eq!(normal_sign(13), 1);
        assert_eq!(normal_sign(14), 1);
        assert_eq!(normal_sign(15), 0);
        assert_eq!(account_normal_side_ok(1, 1), 1);
        assert_eq!(account_normal_side_ok(1, -1), 0);
        assert_eq!(account_normal_side_ok(7, -1), 1);
        assert_eq!(account_normal_side_ok(0, 0), 0);
    }

    #[test]
    fn t_amounts_and_journal_validation() {
        assert_eq!(journal_amount_valid(1), 1);
        assert_eq!(journal_amount_valid(0), 0);
        assert_eq!(journal_amount_valid(-1), 0);
        assert_eq!(journal_amount_valid(i64::MAX), 1);
        assert_eq!(journal_amount_valid(i64::MIN), 0);

        assert_eq!(amount_in_bounds(MAX_AMOUNT_MINOR), 1);
        assert_eq!(amount_in_bounds(-MAX_AMOUNT_MINOR), 1);
        assert_eq!(amount_in_bounds(MAX_AMOUNT_MINOR + 1), 0);
        assert_eq!(amount_in_bounds(-MAX_AMOUNT_MINOR - 1), 0);
        assert_eq!(amount_in_bounds(i64::MIN), 0);
        assert_eq!(amount_in_bounds(i64::MAX), 0);

        assert_eq!(journal_line_flags(100, 0), 0);
        assert_eq!(journal_line_flags(0, 100), 0);
        assert_eq!(journal_line_flags(-1, 0), ERR_NEGATIVE);
        assert_eq!(journal_line_flags(0, -1), ERR_NEGATIVE);
        assert_eq!(journal_line_flags(0, 0), ERR_ZERO_LINE);
        assert_eq!(journal_line_flags(50, 100), ERR_BOTH_SIDES);

        assert_eq!(journal_totals_flags(0, 0, 0, 0), ERR_EMPTY);
        assert_eq!(journal_totals_flags(2, 0, 100, 100), 0);
        assert_eq!(journal_totals_flags(2, ERR_ODD_BUFFER, 100, 90), ERR_ODD_BUFFER | ERR_UNBALANCED);
        assert_eq!(journal_totals_flags(2, 0, -1, -1), ERR_NEGATIVE);
        assert_eq!(journal_totals_flags(2, ERR_ZERO_LINE, 100, 100), ERR_ZERO_LINE);
        assert_eq!(journal_entry_balanced(2, 0, 100, 100), 1);
        assert_eq!(journal_entry_balanced(2, 0, 100, 90), 0);
        assert_eq!(journal_entry_balanced(0, 0, 0, 0), 0);

        assert_eq!(journal_imbalance(100, 90), 10);
        assert_eq!(journal_imbalance(90, 100), -10);
        assert_eq!(journal_imbalance(i64::MAX, -10), i64::MAX);
        assert_eq!(journal_imbalance(i64::MIN, 10), i64::MIN);

        assert_eq!(trial_balance_parity(1000, 1000, 0), 1);
        assert_eq!(trial_balance_parity(0, 0, 0), 1);
        assert_eq!(trial_balance_parity(1000, 1000, 1), 0);
        assert_eq!(trial_balance_parity(1000, 999, 0), 0);
        assert_eq!(trial_balance_parity(-1, -1, 0), 0);
    }

    #[test]
    fn t_dates_periods_and_fiscal_years() {
        assert_eq!(fiscal_year_match(2025, 2025, 20250501), 1);
        assert_eq!(fiscal_year_match(2024, 2024, 20240229), 1);
        assert_eq!(fiscal_year_match(2000, 2000, 20000229), 1);
        assert_eq!(fiscal_year_match(2023, 2023, 20230229), 0);
        assert_eq!(fiscal_year_match(2100, 2100, 21000229), 0);
        assert_eq!(fiscal_year_match(2026, 2025, 20250501), 0);
        assert_eq!(fiscal_year_match(1899, 1899, 18990501), 0);
        assert_eq!(fiscal_year_match(2025, 2025, 20251301), 0);

        assert_eq!(period_in_range(20260401, 20260401, 20270331), 1);
        assert_eq!(period_in_range(20270331, 20260401, 20270331), 1);
        assert_eq!(period_in_range(20260331, 20260401, 20270331), 0);
        assert_eq!(period_in_range(20260501, 20270331, 20260401), 0);
        assert_eq!(period_in_range(0, -1, 10), 0);

        assert_eq!(days_between(19700101, 20261023), 20749);
        assert_eq!(days_between(20260101, 20261231), 364);
        assert_eq!(days_between(20240228, 20240301), 2);
        assert_eq!(days_between(20230228, 20230301), 1);
        assert_eq!(days_between(20000228, 20000301), 2);
        assert_eq!(days_between(21000228, 21000301), 1);
        assert_eq!(days_between(19700101, 16000301), -135080);
        assert_eq!(days_between(19700101, 99991231), 2932896);
        assert_eq!(days_between(20261023, 20261023), 0);

        assert_eq!(aging_bucket(20261031, 20261031), 0);
        assert_eq!(aging_bucket(20261031, 20261001), 0);
        assert_eq!(aging_bucket(20261031, 20261101), 1);
        assert_eq!(aging_bucket(20261031, 20261130), 1);
        assert_eq!(aging_bucket(20261031, 20261201), 2);
        assert_eq!(aging_bucket(20261031, 20261230), 2);
        assert_eq!(aging_bucket(20261031, 20261231), 3);
        assert_eq!(aging_bucket(20261031, 20270129), 3);
        assert_eq!(aging_bucket(20261031, 20270130), 4);
    }

    #[test]
    fn t_transitions_and_sequence() {
        assert_eq!(journal_status_transition(JOURNAL_DRAFT, ACTION_POST), TRANSITION_PROCEED);
        assert_eq!(journal_status_transition(JOURNAL_POSTED, ACTION_REVERSE), TRANSITION_PROCEED);
        assert_eq!(journal_status_transition(JOURNAL_REVERSED, ACTION_REVERSE), TRANSITION_ALREADY_REVERSED);
        assert_eq!(journal_status_transition(JOURNAL_DRAFT, ACTION_DELETE), TRANSITION_PROCEED);
        assert_eq!(journal_status_transition(JOURNAL_POSTED, ACTION_DELETE), TRANSITION_DELETE_FORBIDDEN);
        assert_eq!(journal_status_transition(JOURNAL_REVERSED, ACTION_DELETE), TRANSITION_DELETE_FORBIDDEN);
        assert_eq!(journal_status_transition(JOURNAL_REVERSAL, ACTION_DELETE), TRANSITION_DELETE_FORBIDDEN);
        assert_eq!(journal_status_transition(JOURNAL_POSTED, ACTION_POST), TRANSITION_INVALID);
        assert_eq!(journal_status_transition(JOURNAL_REVERSAL, ACTION_REVERSE), TRANSITION_INVALID);

        assert_eq!(approval_status_transition(0, 1, 0, 0, 0), APPROVAL_PROCEED);
        assert_eq!(approval_status_transition(0, 0, 0, 0, 0), APPROVAL_HUMAN_REQUIRED);
        assert_eq!(approval_status_transition(1, 1, 0, 0, 0), APPROVAL_NOT_PENDING);
        assert_eq!(approval_status_transition(0, 1, 0, 1, 0), APPROVAL_REAUTH_REQUIRED);
        assert_eq!(approval_status_transition(0, 1, 0, 1, 1), APPROVAL_PROCEED);
        assert_eq!(approval_status_transition(0, 1, 1, 0, 0), APPROVAL_MAKER_APPROVER);

        assert_eq!(next_sequence(-5), 0);
        assert_eq!(next_sequence(0), 1);
        assert_eq!(next_sequence(41), 42);
        assert_eq!(next_sequence(i32::MAX), i32::MAX);
    }

    #[test]
    fn t_tax_and_reconciliation() {
        assert_eq!(consumption_rate_bps(20140331, 0), -1);
        assert_eq!(consumption_rate_bps(20140401, 0), 800);
        assert_eq!(consumption_rate_bps(20190930, 1), 800);
        assert_eq!(consumption_rate_bps(20191001, 0), 1000);
        assert_eq!(consumption_rate_bps(20191001, 1), 800);
        assert_eq!(consumption_rate_bps(20191001, 2), 800);
        assert_eq!(consumption_rate_bps(20270331, 1), 800);
        assert_eq!(consumption_rate_bps(20270401, 1), -1);
        assert_eq!(consumption_rate_bps(20270401, 2), 800);
        assert_eq!(consumption_rate_bps(20270401, 0), 1000);
        assert_eq!(consumption_rate_bps(20270401, 3), -1);

        assert_eq!(deduction_percent(20261022, 1), 100);
        assert_eq!(deduction_percent(20230930, 0), 100);
        assert_eq!(deduction_percent(20231001, 0), 80);
        assert_eq!(deduction_percent(20260930, 0), 80);
        assert_eq!(deduction_percent(20261001, 0), 70);
        assert_eq!(deduction_percent(20281001, 0), 50);
        assert_eq!(deduction_percent(20301001, 0), 30);
        assert_eq!(deduction_percent(20311001, 0), 0);

        assert_eq!(tax_for_base(83333, 1000, 0, 0), 8333);
        assert_eq!(tax_for_base(83333, 1000, 0, 1), 8333);
        assert_eq!(tax_for_base(83333, 1000, 0, 2), 8334);
        assert_eq!(tax_for_base(12345, 800, 0, 0), 987);
        assert_eq!(tax_for_base(12345, 800, 0, 1), 988);
        assert_eq!(tax_for_base(83333, 1000, 2, 0), 0);
        assert_eq!(tax_for_base(60000, 1000, 1, 0), 5454);
        assert_eq!(tax_for_base(40000, 800, 1, 0), 2962);
        assert_eq!(tax_for_base(1000, 1000, 1, 1), 91);
        assert_eq!(tax_for_base(-100, 1000, 1, 0), -9);
        assert_eq!(tax_for_base(900_000_000_000_000, 1000, 1, 0), 81_818_181_818_181);
        assert_eq!(tax_for_base(900_000_000_000_000, 1000, 1, 1), 81_818_181_818_182);
        assert_eq!(tax_for_base(i64::MIN, 10000, 0, 0), i64::MIN);
        assert_eq!(tax_for_base(i64::MAX, 10000, 0, 0), i64::MAX);
        assert_eq!(tax_for_base(1000, 0, 0, 0), 0);
        assert_eq!(tax_for_base(1000, 10001, 0, 0), 0);
        assert_eq!(tax_for_base(1000, 1000, 3, 0), 0);
        assert_eq!(tax_for_base(1000, 1000, 0, 3), 0);

        assert_eq!(payment_kind(0, 100, 500), 0);
        assert_eq!(payment_kind(1000, 1000, 500), 1);
        assert_eq!(payment_kind(1000, 600, 440), 2);
        assert_eq!(payment_kind(1000, 500, 440), 3);
        assert_eq!(payment_kind(1000, 1200, 500), 4);
        assert_eq!(payment_kind(i64::MIN, 1, 0), 0);

        assert_eq!(match_level(0, 1, 3), 0);
        assert_eq!(match_level(1, 1, 0), 3);
        assert_eq!(match_level(2, 0, 2), 3);
        assert_eq!(match_level(1, 0, 1), 2);
        assert_eq!(match_level(1, 0, 0), 1);
        assert_eq!(match_level(3, 1, 0), 1);
        assert_eq!(match_level(4, 0, 1), 0);
        assert_eq!(match_level(5, 1, 3), 0);

        assert_eq!(registration_format_ok(14, 84, 13), 1);
        assert_eq!(registration_format_ok(14, 116, 13), 0);
        assert_eq!(registration_format_ok(13, 84, 12), 0);
        assert_eq!(registration_format_ok(14, 84, 12), 0);
    }
}
