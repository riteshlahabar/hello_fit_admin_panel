// How a document type and a verify status are spelled on the trainer view —
// client, 27-11-2026, who read "ID_PROOF" and "Awaiting verification:
// BANK_DETAILS" on the screen.
//
// The gate reasons are already worded by the API
// (`modules/instructor/document-labels.ts`); this is the same table for the
// one place the panel spells a docType itself — the card heading. A table
// rather than title-casing, because "PAN" must not become "Pan" and "ID
// proof" is not what title-casing gives.

const DOC_LABELS: Record<string, string> = {
  ID_PROOF: 'ID proof',
  ADDRESS_PROOF: 'Address proof',
  PAN: 'PAN',
  BANK_DETAILS: 'Bank details',
  YOGA_CERTIFICATION: 'Yoga certification',
  PERSONAL_TRAINER_CERT: 'Personal Trainer certification',
  SPECIAL_POPULATION_CERT: 'Special Population certification',
  POLICE_VERIFICATION: 'Police verification',
  PHOTO: 'Photo',
  OTHER: 'Other',
};

/** Words for a single enum spelling; an unlisted one loses its underscores. */
const words = (value: string) => {
  const lower = value.replace(/_/g, ' ').toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

export const docLabel = (docType: string) =>
  DOC_LABELS[docType] ?? words(docType);

/** PENDING → Pending. Statuses are single words, so title-casing is enough. */
export const statusLabel = (status: string) => words(status);
