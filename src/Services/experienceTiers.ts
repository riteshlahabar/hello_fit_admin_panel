// Trainer experience tiers: the key the API stores -> the label the admin reads.
// Order is the order shown (checkboxes, badges). Matches the backend's
// allowedExperienceOptions keys.

export const EXPERIENCE_TIERS = [
  { key: 'PT_UPTO_2Y', label: 'Basic' },
  { key: 'PT_2Y_PLUS', label: 'Standard' },
  { key: 'PT_SP_1Y_PLUS', label: 'Premium' },
  { key: 'PT_SP_3Y_PLUS', label: 'Elite' },
] as const;

export type ExperienceTierKey = (typeof EXPERIENCE_TIERS)[number]['key'];

/** Labels for the given keys, in tier order; unknown keys are dropped. */
export const tierLabels = (keys: readonly string[]): string[] =>
  EXPERIENCE_TIERS.filter((t) => keys.includes(t.key)).map((t) => t.label);
