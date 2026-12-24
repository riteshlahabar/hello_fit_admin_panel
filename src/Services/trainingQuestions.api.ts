// Typed calls for /admin/training-questions -- the Yes/No questions a trainer
// answers in the trainer app after approval, before setting availability
// (client, 24-12-2026).
//
// Matches hello_fit_backend/src/modules/training/dto/training-question.dto.ts:
// the list pages and sorts on the server and PUT is a full replace.

import { api } from './api';
import { listed, qs } from './masters.api';

export type TrainingSort = 'question' | 'correctAnswer' | 'sortOrder' | 'isActive';

export interface TrainingQuestion {
  id: string;
  question: string;
  /** true = Yes, false = No. */
  correctAnswer: boolean;
  sortOrder: number;
  isActive: boolean;
}

/** What Add / Edit sends. No `sortOrder` = last on add, unchanged on edit. */
export interface TrainingQuestionBody {
  question: string;
  correctAnswer: boolean;
  sortOrder?: number;
  isActive: boolean;
}

export interface TrainingQuestionQuery {
  /** Matches the question text. */
  q?: string;
  isActive?: 'true' | 'false';
  sortBy?: TrainingSort;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const yesNo = (value: boolean): string => (value ? 'Yes' : 'No');

const BASE = '/admin/training-questions';

export const trainingQuestionsApi = {
  list: async (query: TrainingQuestionQuery = {}) =>
    listed<TrainingQuestion>(await api.get<TrainingQuestion[]>(`${BASE}${qs({ ...query })}`)),
  create: (body: TrainingQuestionBody) => api.post<TrainingQuestion>(BASE, body),
  update: (id: string, body: TrainingQuestionBody) =>
    api.put<TrainingQuestion>(`${BASE}/${encodeURIComponent(id)}`, body),
  remove: (id: string) => api.delete<null>(`${BASE}/${encodeURIComponent(id)}`),
  /** Same filters as the list, so the file holds what the table shows. */
  exportUrl: (format: string, query: TrainingQuestionQuery) =>
    `${BASE}/export${qs({ ...query, format, page: undefined, limit: undefined })}`,
  importUrl: `${BASE}/import`,
};
