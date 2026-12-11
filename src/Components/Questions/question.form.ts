// The Add / Edit dialog's state, its checks, and the mapping of the API's
// validation messages back onto fields. Pure -- no React here.
//
// The client's rule (19-11-2026): name the field, mark it, take the admin to
// the first one. The API runs the same checks again (SaveQuestionDto + its
// cross-field options rule), so a stale tab cannot slip past.

import {
  canRestrict,
  type AnswerType,
  type Question,
  type QuestionBody,
  type QuestionStage,
} from '../../Services/questions.api';

export interface QuestionForm {
  question: string;
  stage: QuestionStage | '';
  answerType: AnswerType | '';
  options: string[];
  allowedExperienceOptions: string[];
  isActive: boolean;
}

export type QuestionField = 'question' | 'stage' | 'answerType' | 'options' | 'allowedExperienceOptions';
export type QuestionErrors = Partial<Record<QuestionField, string>>;

/** Field order on screen -- the first offender in this order gets the focus. */
export const FIELD_ORDER: QuestionField[] = [
  'question',
  'stage',
  'answerType',
  'options',
  'allowedExperienceOptions',
];

export const QUESTION_MAX = 1000;
export const OPTION_MAX = 200;
export const OPTIONS_MAX = 50;

export const emptyForm = (): QuestionForm => ({
  question: '',
  stage: '',
  answerType: '',
  options: [],
  allowedExperienceOptions: [],
  isActive: true,
});

export const formFromQuestion = (q: Question): QuestionForm => ({
  question: q.question,
  stage: q.stage,
  answerType: q.answerType,
  options: [...(q.options ?? [])],
  allowedExperienceOptions: [...(q.allowedExperienceOptions ?? [])],
  isActive: q.isActive,
});

export function validate(form: QuestionForm): QuestionErrors {
  const errors: QuestionErrors = {};
  const text = form.question.trim();
  if (!text) errors.question = 'Enter the question';
  else if (text.length > QUESTION_MAX)
    errors.question = `Question must be at most ${QUESTION_MAX} characters`;
  if (!form.stage) errors.stage = 'Choose when this question is asked';
  if (!form.answerType) errors.answerType = 'Choose how the customer answers';
  if (form.answerType === 'MULTI_CHOICE' && form.options.length < 2)
    errors.options = 'Add at least two choices for a multiple-choice question';
  return errors;
}

/** The body the API takes. Options only on MULTI_CHOICE -- none otherwise. */
export function toBody(form: QuestionForm): QuestionBody {
  const answerType = form.answerType as AnswerType;
  return {
    question: form.question.trim(),
    stage: form.stage as QuestionStage,
    answerType,
    ...(answerType === 'MULTI_CHOICE' ? { options: form.options } : {}),
    allowedExperienceOptions: canRestrict(form.stage, answerType) ? form.allowedExperienceOptions : [],
    isActive: form.isActive,
  };
}

/**
 * The API's 400 carries `details` in two shapes: the DTO's `string[]`, each
 * message led by the field name ("question is required", "each option must be
 * text"), and the service's cross-field `[{ field, message }]` ("Only a
 * multiple-choice question takes options"). Anything naming no field stays for
 * the toast.
 */

function fieldOf(message: string): QuestionField | undefined {
  const lower = message.toLowerCase();
  if (lower.startsWith('allowedexperienceoptions') || lower.includes('tier')) return 'allowedExperienceOptions';
  if (lower.startsWith('question')) return 'question';
  if (lower.startsWith('stage')) return 'stage';
  if (lower.startsWith('answertype')) return 'answerType';
  if (/\boptions?\b|choice/.test(lower)) return 'options';
  return undefined;
}

export function mapServerErrors(details: unknown): QuestionErrors {
  const errors: QuestionErrors = {};
  if (!Array.isArray(details)) return errors;
  for (const raw of details) {
    let field: QuestionField | undefined;
    let message = '';
    if (typeof raw === 'string') {
      field = fieldOf(raw);
      message = raw;
    } else if (raw && typeof raw === 'object') {
      const item = raw as { field?: unknown; message?: unknown };
      message = String(item.message ?? '');
      field = FIELD_ORDER.find((f) => f === item.field) ?? fieldOf(message);
    }
    if (field && message && !errors[field])
      errors[field] = message.charAt(0).toUpperCase() + message.slice(1);
  }
  return errors;
}

/** Scroll to and focus the first invalid field. */
export function focusFirst(errors: QuestionErrors): string | undefined {
  const first = FIELD_ORDER.find((f) => errors[f]);
  if (!first) return undefined;
  const el = document.getElementById(`q-${first}`);
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  (el as HTMLElement | null)?.focus({ preventScroll: true });
  return errors[first];
}
