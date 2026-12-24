// `GET /admin/instructors/:id/rules-signature`, behind `instructors:view`.
//
// Its own request, never part of the list or the detail call: the signature is
// private like a KYC document, so the link is short-lived and only asked for
// when the trainer page is open.

import { api } from './api';

export interface RulesSignature {
  /** `dd-mm-yyyy HH:mm:ss`, printed as it comes. */
  signedAt: string;
  url: string;
}

/** Null means the trainer has not signed. */
export const rulesSignatureApi = {
  get: (instructorId: string) =>
    api.get<RulesSignature | null>(
      `/admin/instructors/${instructorId}/rules-signature`,
    ),
};
