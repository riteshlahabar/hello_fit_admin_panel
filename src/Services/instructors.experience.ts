// The page-16 experience block of `GET /admin/instructors/:id` (client,
// 02-12-2026), and the one rule the commission field needs.
//
// Two shapes, because the two surfaces are allowed to know different things:
// the trainer app's route carries `trainerSharePct` only, this one adds the
// commission the option suggests. → `state/pricing-rules.md`

/** What the trainer picked, as the verification screen shows it. */
export interface ExperienceView {
  /** The option key, or null when they have not picked — or picked a key the
   *  client has since edited out of the setting, which reads the same way. */
  option: string | null;
  label: string | null;
  /** `DocumentType` values this option makes mandatory. */
  certificates: string[];
  /** Absent on the not-picked shape, so optional here. */
  trainerSharePct?: number;
  /**
   * The platform cut this option suggests. **A suggestion only** — the
   * reviewer may type a different figure, and `InstructorProfile.commissionPct`
   * is what the payout reads.
   */
  suggestedCommissionPct: number | null;
}

/** One row of the correction dropdown — the whole list, commission included. */
export interface ExperienceOptionRow {
  key: string;
  label: string;
  certificates: string[];
  trainerSharePct: number;
  commissionPct: number;
}

/** What the reviewer typed, judged before anything is sent. */
export type CommissionInput =
  | { ok: true; value: number | null }
  | { ok: false; message: string };

/**
 * The commission field is **optional**: left empty it clears the override and
 * the service's own percent applies, which is the normal case — so an empty
 * box is `null`, not an error.
 *
 * Everything else matches the DTO (`AdminUpdateInstructorDto.commissionPct`):
 * a number, 0–100, at most two decimals. Checked here so the message names
 * the field instead of arriving as a 400 from the API.
 */
export function readCommission(raw: string): CommissionInput {
  const text = raw.trim();
  if (text === '') return { ok: true, value: null };

  const value = Number(text);
  if (!Number.isFinite(value)) {
    return { ok: false, message: 'Commission must be a number, or empty.' };
  }
  if (value < 0 || value > 100) {
    return { ok: false, message: 'Commission must be between 0 and 100.' };
  }
  if (Math.round(value * 100) !== value * 100) {
    return { ok: false, message: 'Commission takes at most two decimals.' };
  }
  return { ok: true, value };
}
