// The Add / Edit dialog's state, its checks, and the mapping of the API's
// validation messages back onto fields. Pure -- no React here.

import type { TrainingQuestion, TrainingQuestionBody } from '../../Services/trainingQuestions.api';

export interface TrainingForm {
  question: string;
  correctAnswer: '' | 'yes' | 'no';
  /** Text, so an empty box stays empty. Blank = the API picks the place. */
  sortOrder: string;
  isActive: boolean;
}

export type TrainingField = 'question' | 'correctAnswer' | 'sortOrder';
export type TrainingErrors = Partial<Record<TrainingField, string>>;

/** Field order on screen -- the first offender in this order gets the focus. */
const FIELD_ORDER: TrainingField[] = ['question', 'correctAnswer', 'sortOrder'];

export const QUESTION_MAX = 1000;
const SORT_MAX = 9999;

const MESSAGE: Record<TrainingField, string> = {
  question: 'Enter the question',
  correctAnswer: 'Choose the correct answer',
  sortOrder: `Sort order must be a whole number from 0 to ${SORT_MAX}`,
};

export const formFrom = (q: TrainingQuestion | null): TrainingForm => ({
  question: q?.question ?? '',
  correctAnswer: q ? (q.correctAnswer ? 'yes' : 'no') : '',
  sortOrder: q ? String(q.sortOrder) : '',
  isActive: q?.isActive ?? true,
});

export function validate(form: TrainingForm): TrainingErrors {
  const errors: TrainingErrors = {};
  const text = form.question.trim();
  const order = form.sortOrder.trim();
  if (!text) errors.question = MESSAGE.question;
  else if (text.length > QUESTION_MAX)
    errors.question = `Question must be at most ${QUESTION_MAX} characters`;
  if (!form.correctAnswer) errors.correctAnswer = MESSAGE.correctAnswer;
  if (order && (!/^\d+$/.test(order) || Number(order) > SORT_MAX)) errors.sortOrder = MESSAGE.sortOrder;
  return errors;
}

export function toBody(form: TrainingForm): TrainingQuestionBody {
  const order = form.sortOrder.trim();
  return {
    question: form.question.trim(),
    correctAnswer: form.correctAnswer === 'yes',
    ...(order ? { sortOrder: Number(order) } : {}),
    isActive: form.isActive,
  };
}

/** The API's 400 `details` are messages led by the field name. */
export function mapServerErrors(details: unknown): TrainingErrors {
  const errors: TrainingErrors = {};
  if (!Array.isArray(details)) return errors;
  for (const line of details.map(String)) {
    const field = FIELD_ORDER.find((f) => line.startsWith(f));
    if (field) errors[field] ??= MESSAGE[field];
  }
  return errors;
}

/** Scroll to and focus the first invalid field; answers its message. */
export function focusFirst(errors: TrainingErrors): string | undefined {
  const first = FIELD_ORDER.find((f) => errors[f]);
  if (!first) return undefined;
  const el = document.getElementById(`tq-${first}`);
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el?.focus({ preventScroll: true });
  return errors[first];
}
