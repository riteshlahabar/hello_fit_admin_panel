// Typed calls for /admin/questions -- the mandatory questionnaire (client docx
// "Mandatory Questioner", 10-12-2026). One common list for every service; the
// customer answers the BEFORE_TRAINER ones before the trainer list, the
// AFTER_BOOKING ones once the booking is made.
//
// Matches hello_fit_backend/src/modules/questionnaire/dto/question.dto.ts:
// the list pages and sorts on the server (sortBy sortOrder|question|createdAt),
// PUT is a full replace, and the reorder body is every id of ONE stage.
//
// Dates arrive formatted (dd-mm-yyyy HH:mm:ss, hard rule 4) and are printed,
// never parsed.

import { api } from './api';
import { listed, qs } from './masters.api';

export type QuestionStage = 'BEFORE_TRAINER' | 'AFTER_BOOKING';
export type AnswerType = 'YES_NO' | 'YES_NO_DETAILS' | 'TEXT' | 'MULTI_CHOICE';
export type QuestionSort = 'sortOrder' | 'question' | 'createdAt';

export interface Question {
  id: string;
  question: string;
  stage: QuestionStage;
  answerType: AnswerType;
  /** MULTI_CHOICE only, at least two. Empty for every other type. */
  options: string[];
  /** Tier keys a "Yes" narrows the trainer list to. Empty = no restriction. */
  allowedExperienceOptions: string[];
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** What the Add / Edit dialog sends. `options` only for MULTI_CHOICE. */
export interface QuestionBody {
  question: string;
  stage: QuestionStage;
  answerType: AnswerType;
  options?: string[];
  allowedExperienceOptions: string[];
  isActive: boolean;
}

export interface QuestionQuery {
  stage?: QuestionStage;
  /** Matches the question text. */
  q?: string;
  isActive?: 'true' | 'false';
  sortBy?: QuestionSort;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const STAGE_LABEL: Record<QuestionStage, string> = {
  BEFORE_TRAINER: 'Before trainer',
  AFTER_BOOKING: 'After booking',
};

export const ANSWER_LABEL: Record<AnswerType, string> = {
  YES_NO: 'Yes/No',
  YES_NO_DETAILS: 'Yes/No + details',
  TEXT: 'Text',
  MULTI_CHOICE: 'Multiple choice',
};

export const STAGES = Object.keys(STAGE_LABEL) as QuestionStage[];
export const ANSWER_TYPES = Object.keys(ANSWER_LABEL) as AnswerType[];

/** Only a Yes/No question has a "Yes" that can narrow the trainer list. */
export const hasYes = (type: AnswerType | ''): boolean =>
  type === 'YES_NO' || type === 'YES_NO_DETAILS';

/**
 * Tier restriction (allowedExperienceOptions) is allowed only before the trainer list is shown, on a
 * Yes/No question -- after booking the trainer is already chosen (client,
 * 10-12-2026). The API refuses it anywhere else, naming the field.
 */
export const canRestrict = (stage: QuestionStage | '', type: AnswerType | ''): boolean =>
  stage === 'BEFORE_TRAINER' && hasYes(type);

const BASE = '/admin/questions';

export const questionsApi = {
  list: async (query: QuestionQuery = {}) =>
    listed<Question>(await api.get<Question[]>(`${BASE}${qs({ ...query })}`)),
  create: (body: QuestionBody) => api.post<Question>(BASE, body),
  update: (id: string, body: QuestionBody) =>
    api.put<Question>(`${BASE}/${encodeURIComponent(id)}`, body),
  /** Soft delete -- answers already given keep their copied question text. */
  remove: (id: string) => api.delete<null>(`${BASE}/${encodeURIComponent(id)}`),
  /** Every id of one stage, top first. */
  reorder: (ids: string[]) => api.put<unknown>(`${BASE}/order`, { ids }),
  /** Same filters as the list, so the file holds what the table shows. */
  exportUrl: (format: string, query: QuestionQuery) =>
    `${BASE}/export${qs({ ...query, format, page: undefined, limit: undefined })}`,
  importUrl: `${BASE}/import`,
};
