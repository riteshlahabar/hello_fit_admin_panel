// Typed calls for /admin/instructors/*, matching the NestJS DTOs in
// hello_fit_backend/src/modules/instructor/dto/admin-instructor.dto.ts.
//
// This is the recruitment pipeline, not a CRUD table. A teacher creates their
// own record by applying from the app (`POST /app/instructor/apply`), so there
// is **no create route** here; what ops does is move
// an applicant along the stages, verify their documents, set the scheduling
// numbers and — once approved — suspend or blacklist.
//
// Three permissions, deliberately split: reads are `instructors:view`, the
// profile and document decisions are `instructors:edit`, and the two
// effectively irreversible ones — approving someone, or taking them off the
// platform — are `instructors:approve`, which the Operations Manager role does
// not get by default.
//
// `PATCH :id` carries the ops-owned fields only: branch, daily cap, the
// services this provider may deliver, and the commission override. The
// teacher's own bio, languages and specialisations are theirs to edit through
// `/app/instructor/profile`; they are shown here, not edited here.

import { api } from './api';
import { listed, qs } from './masters.api';
import type {
  Instructor,
  InstructorDetail,
  InstructorDocument,
  InstructorListQuery,
  OnboardingStage,
  InstructorStatus,
  VerifyStatus,
} from './instructors.types';

// The shapes moved to `instructors.types.ts` on 03-12-2026 (200-line budget)
// and are re-exported here, so every screen keeps importing them from this
// one module. The experience block has its own file — it carries a rule, not
// just shapes.
export type * from './instructors.types';
export type {
  ExperienceView,
  ExperienceOptionRow,
} from './instructors.experience';
export { readCommission } from './instructors.experience';

const BASE = '/admin/instructors';

/**
 * The Services multi-select arrives comma-joined from `CrudPage`, which holds
 * flat form values; the API takes a list of uuids.
 *
 * **An empty value is still sent, not dropped.** "No service" is a real
 * instruction — it takes the provider off the website — and dropping the key
 * would leave the old selection in place, which is the opposite of what the
 * admin just did. Same reasoning as `packageBody` in `pricing.api.ts`.
 */
function instructorBody(body: Record<string, unknown>): Record<string, unknown> {
  const raw = body.serviceIds;
  if (raw === undefined) return body;

  return { ...body, serviceIds: String(raw).split(',').filter(Boolean) };
}

export const instructorsApi = {
  list: async (query: InstructorListQuery = {}) =>
    listed<Instructor>(await api.get<Instructor[]>(`${BASE}${qs(query)}`)),

  get: (id: string) => api.get<InstructorDetail>(`${BASE}/${id}`),

  /** A short-lived signed URL for one document. */
  documentUrl: (id: string, documentId: string) =>
    api.get<{ url: string; expiresIn: number }>(
      `${BASE}/${id}/documents/${documentId}/url`,
    ),

  /** `instructors:edit`. A remark is mandatory on a rejection. */
  verifyDocument: (
    id: string,
    documentId: string,
    body: { verifyStatus: VerifyStatus; remarks?: string },
  ) =>
    api.post<InstructorDocument>(
      `${BASE}/${id}/documents/${documentId}/verify`,
      body,
    ),

  /**
   * `instructors:approve`. Refused when the transition is illegal, and
   * `APPROVED` is refused again while any must-verify document is unverified
   * or expired — the refusal names which.
   */
  // The note is optional on an approval and required on a rejection (client,
  // 26-11-2026); the DTO enforces the second half.
  changeStage: (id: string, body: { stage: OnboardingStage; reason?: string }) =>
    api.post<Instructor>(`${BASE}/${id}/stage`, body),

  /**
   * `instructors:edit`. Branch, daily cap, `serviceIds` and the commission —
   * nothing else; travel buffer and radius came off on 20-11-2026.
   *
   * `serviceIds` is the **whole set**, so an id left out is withdrawn. The API
   * refuses the lot when one service is retired, and names it.
   */
  update: (id: string, body: Record<string, unknown>) =>
    api.patch<Instructor>(`${BASE}/${id}`, instructorBody(body)),

  /** `instructors:delete`, Super Admin by default. Refused while a booking or money holds it. */
  remove: (id: string, reason: string) =>
    api.delete<{ id: string }>(`${BASE}/${id}`, { reason }),

  /** `instructors:approve`. Reports how many sessions need reassigning. */
  changeStatus: (
    id: string,
    body: { status: InstructorStatus; reason: string },
  ) =>
    api.post<Instructor & { upcomingSessions: number }>(
      `${BASE}/${id}/status`,
      body,
    ),
};

/**
 * Stage order, for the list filter. Screening call and demo session are off
 * the pipeline (client, 20-11-2026) so they are not offered; the Prisma enum
 * still carries them, so a row stranded in one keeps rendering its badge.
 */
export const ONBOARDING_STAGES: { value: OnboardingStage; label: string }[] = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'DOCUMENTS_SUBMITTED', label: 'Documents submitted' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

/**
 * The only stages the Stage dialog offers (client, 20-11-2026). Admin decides;
 * the pipeline steps in between are not an admin action. Still intersected
 * with the API's `allowedStages`, which is the authority on what it will take.
 */
export const DECIDABLE_STAGES: OnboardingStage[] = ['APPROVED', 'REJECTED'];
