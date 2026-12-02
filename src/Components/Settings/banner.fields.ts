// The home banner's fields, declared once (PDF 6.11).
//
// A list rather than JSX so three things cannot drift apart: the inputs that
// are drawn, the rules that are checked before Save, and the limits the API's
// DTO enforces. Every `max` here matches a `@MaxLength` in
// hello_fit_backend/src/modules/cms/dto/home-banner.dto.ts — raise one and
// you raise the other, or the form lets through what the API refuses.

import type { HomeBannerForm } from '../../Services/cms.api';

export type BannerFieldName = keyof Omit<HomeBannerForm, 'isActive'>;

export interface BannerField {
  name: BannerFieldName;
  label: string;
  required?: boolean;
  /**
   * The character limit on a text field, and the highest accepted value on
   * the one number field — the input reads it as `maxLength` or `max`
   * accordingly.
   */
  max: number;
  type?: 'text' | 'textarea' | 'number';
  placeholder?: string;
  help?: string;
  /** Half-width on a wide screen; a long line takes the whole row. */
  wide?: boolean;
}

export interface BannerSection {
  title: string;
  hint?: string;
  fields: BannerField[];
}

const LINK_HELP =
  'A page on this site (/find-a-trainer), a section of the home page ' +
  '(#categories) or a full https:// address.';

export const BANNER_SECTIONS: BannerSection[] = [
  {
    title: 'Headline',
    hint: 'The large text on the left of the banner.',
    fields: [
      {
        name: 'subTitle',
        label: 'Sub title',
        required: true,
        max: 60,
        placeholder: 'Fitness that fits your life',
        help: 'The small line above the headline.',
      },
      { name: 'titleLine1', label: 'Main title line 1', required: true, max: 40 },
      { name: 'titleLine2', label: 'Main title line 2', max: 40 },
      {
        name: 'titleHighlight',
        label: 'Main title highlight',
        max: 40,
        help: 'The third line, shown in the brand orange.',
      },
      {
        name: 'description',
        label: 'Description',
        required: true,
        max: 300,
        type: 'textarea',
        wide: true,
      },
    ],
  },
  {
    title: 'Buttons',
    fields: [
      { name: 'primaryLabel', label: 'Button 1 label', required: true, max: 40 },
      {
        name: 'primaryHref',
        label: 'Button 1 link',
        required: true,
        max: 200,
        placeholder: '/find-a-trainer',
        help: LINK_HELP,
      },
      { name: 'secondaryLabel', label: 'Button 2 label', max: 40 },
      {
        name: 'secondaryHref',
        label: 'Button 2 link',
        max: 200,
        placeholder: '#categories',
        help: LINK_HELP,
      },
    ],
  },
  {
    title: 'Customer review',
    hint: 'The stars and line beside the three faces.',
    fields: [
      { name: 'reviewText', label: 'Review text', max: 120 },
      {
        name: 'reviewStars',
        label: 'Review stars',
        required: true,
        max: 5,
        type: 'number',
        help: 'A whole number from 1 to 5.',
      },
    ],
  },
  {
    title: 'Right side note',
    hint: 'The small block at the lower right of the banner.',
    fields: [
      { name: 'sideSubTitle', label: 'Right side sub title', max: 60 },
      { name: 'sideTitleLine1', label: 'Right side title line 1', max: 40 },
      { name: 'sideTitleLine2', label: 'Right side title line 2', max: 40 },
      {
        name: 'sideDescription',
        label: 'Right side description',
        max: 160,
        type: 'textarea',
        wide: true,
      },
    ],
  },
];

export const BANNER_FIELDS: BannerField[] = BANNER_SECTIONS.flatMap(
  (section) => section.fields,
);

/** The same shape the API's `HREF` regex accepts — see the DTO. */
const HREF = /^(\/\S*|#\S*|https?:\/\/\S+)$/;

/**
 * One field's complaint, or null. Returned as a message rather than a
 * boolean because the client asked for the message to name the field
 * (19 Nov 2026), and "Required" under an input does not.
 */
export function validateField(
  field: BannerField,
  raw: string,
): string | null {
  const value = raw.trim();

  if (field.name === 'reviewStars') {
    const stars = Number(value);
    return Number.isInteger(stars) && stars >= 1 && stars <= 5
      ? null
      : 'Review stars must be a whole number from 1 to 5';
  }

  if (!value) {
    return field.required ? `${field.label} is required` : null;
  }

  if (value.length > field.max) {
    return `${field.label} cannot exceed ${field.max} characters`;
  }

  if (field.name === 'description' && value.length < 10) {
    return 'Description must be at least 10 characters';
  }

  if ((field.name === 'primaryHref' || field.name === 'secondaryHref') &&
      !HREF.test(value)) {
    return `${field.label} is invalid. ${LINK_HELP}`;
  }

  return null;
}

/** Every complaint, keyed by field, in the order the fields are drawn. */
export function validateAll(
  form: HomeBannerForm,
): Partial<Record<BannerFieldName, string>> {
  const errors: Partial<Record<BannerFieldName, string>> = {};

  for (const field of BANNER_FIELDS) {
    const message = validateField(field, String(form[field.name] ?? ''));
    if (message) errors[field.name] = message;
  }

  return errors;
}
