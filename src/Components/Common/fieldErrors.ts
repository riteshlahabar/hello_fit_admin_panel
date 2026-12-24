// Puts the API's refusal under the field it is about.
//
// A validation failure arrives as `message: 'Request validation failed'` with
// the reasons in `details`, one string each, opening with the DTO property:
// "dob must be a valid ISO 8601 date string". That property is the form
// field's `name`, which is how a reason finds its field; the few written by
// hand on the API open with the label instead ("pincode must be a 6-digit…").

export interface ErrorField {
  /** The name the API knows the field by. */
  name: string;
  label: string;
  /** The control's DOM id, where it is not `name`. */
  id?: string;
}

/** Field name -> the message to show under it. */
export type FieldErrors = Record<string, string>;

export interface SaveError {
  message: string;
  details?: unknown;
}

/** `Base price (₹)` reads `Base price` in a sentence. */
const spoken = (label: string) => label.replace(/\s*\(.*\)$/, '');

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The API library's stock wording, said plainly. */
const PLAIN: [string, string][] = [
  ['a valid ISO 8601 date string', 'a valid date'],
  ['longer than or equal to', 'at least'],
  ['shorter than or equal to', 'at most'],
];

/** The message with the labels an admin sees in place of property names. */
function readable(message: string, field: ErrorField, fields: ErrorField[]): string {
  let text = message.replace(/^each value in /, '');
  if (text.startsWith(`${field.name} `))
    text = spoken(field.label) + text.slice(field.name.length);
  // Only camelCase names: `name` or `code` further in is an ordinary word.
  for (const f of fields)
    if (/[A-Z]/.test(f.name))
      text = text.replace(new RegExp(`\\b${f.name}\\b`, 'g'), spoken(f.label));
  for (const [stock, plain] of PLAIN) text = text.replace(stock, plain);
  return upperFirst(text);
}

function fieldOf(message: string, fields: ErrorField[]): ErrorField | undefined {
  const text = message.replace(/^each value in /, '');
  const lower = text.toLowerCase();
  return (
    fields.find((f) => text.startsWith(`${f.name} `)) ??
    fields.find((f) => lower.startsWith(`${spoken(f.label).toLowerCase()} `))
  );
}

/** The first message per field, and the first one that belongs to none. */
export function mapSaveError(
  error: SaveError | undefined,
  fields: ErrorField[],
): { errors: FieldErrors; other?: string } {
  const listed = Array.isArray(error?.details)
    ? error.details.filter((d): d is string => typeof d === 'string')
    : [];
  const errors: FieldErrors = {};
  let other: string | undefined;

  for (const message of listed.length ? listed : [error?.message ?? '']) {
    const field = fieldOf(message, fields);
    if (field) errors[field.name] ??= readable(message, field, fields);
    else other ??= message || undefined;
  }
  return { errors, other };
}

/** Scrolls to and focuses the first refused field, in the form's own order. */
export function focusFirstError(errors: FieldErrors, fields: ErrorField[]) {
  const first = fields.find((f) => errors[f.name]);
  if (!first) return;
  const id = first.id ?? first.name;
  const control =
    document.getElementById(id) ??
    // A row of checkboxes has an id per box: `allowedWeekdays-0`.
    document.querySelector<HTMLElement>(`[id^="${id}-"]`);
  control?.scrollIntoView({ block: 'center' });
  control?.focus({ preventScroll: true });
}
