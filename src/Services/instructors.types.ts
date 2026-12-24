// The shapes behind /admin/instructors/* — the Prisma enums mirrored and the
// response bodies the trainer screens render.
//
// Split out of `instructors.api.ts` on 03-12-2026 when the experience block
// was added: the service file was past the 200-line budget and the types are
// most of what was in it. `instructors.api.ts` re-exports every name here, so
// nothing that imports from it had to change.
//
// Every date on these interfaces arrives already `dd-mm-yyyy` (hard rule 4,
// formatted by `instructor-view.ts` on the way out). Print the string; never
// put one through `new Date()`.

import type { ListQuery } from './masters.api';
import type {
  ExperienceOptionRow,
  ExperienceView,
} from './instructors.experience';


/** Prisma enums, mirrored. */
export type OnboardingStage =
  | 'APPLIED'
  | 'DOCUMENTS_SUBMITTED'
  | 'SCREENING_CALL'
  | 'DEMO_SESSION'
  | 'APPROVED'
  | 'REJECTED';

export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export type InstructorStatus = 'ACTIVE' | 'SUSPENDED' | 'BLACKLISTED';

export type DutyStatus = 'ON_DUTY' | 'OFF_DUTY';

export type VerifyStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface Instructor {
  id: string;
  userId: string;
  name: string;
  gender: string;
  experienceYears: number;
  languages: string[];
  specialisations: string[];
  /** The wizard's professional and address pages (added 19-11-2026). */
  qualification: string | null;
  institute: string | null;
  city: string | null;
  /** Per-provider commission override as a percent; null uses the service's. */
  commissionPct: string | null;
  branchId: string | null;
  dailySessionCap: number;
  travelBufferMin: number;
  travelRadiusKm: number;
  kycStatus: KycStatus;
  onboardingStage: OnboardingStage;
  ratingAvg: string;
  ratingCount: number;
  reliabilityScore: string;
  dutyStatus: DutyStatus;
  status: InstructorStatus;
  statusReason: string | null;
  codeOfConductAt: string | null;
  joinedAt: string | null;
  createdAt: string;
  user: { id: string; mobile: string; status: string };
  branch?: { id: string; name: string } | null;
  /**
   * The services this provider currently delivers — what the Edit dialog's
   * Services multi-select starts on (client, 20-11-2026). On the list row
   * rather than behind the detail call, so opening Edit costs no request.
   */
  instructorServices?: {
    serviceId: string;
    service: { id: string; name: string };
  }[];
}

/** `GET :id` adds the document set and what is blocking approval. */
export interface InstructorDocument {
  id: string;
  docType: string;
  /** In full. Null with `numberError` when the server cannot decrypt it. */
  number: string | null;
  numberError?: string;
  verifyStatus: VerifyStatus;
  remarks: string | null;
  /**
   * `expiryDate`, not `expiresAt` — the column's name, and what
   * `documentView` puts on the wire. Already `dd-mm-yyyy` (hard rule 4):
   * print it, never put it through `new Date()`.
   */
  expiryDate: string | null;
  issueDate: string | null;
  createdAt: string;
  /**
   * Whether the stored file can be shown inline. Derived server-side from
   * the object key's extension, because the key itself never
   * leaves the API — the review page shows a thumbnail for an IMAGE and a
   * file tile for a PDF.
   */
  fileKind: 'IMAGE' | 'PDF' | 'OTHER';
}

/**
 * One service this provider offers (PDF 6.5, "review provider service
 * information").
 *
 * `approvedAt` is the switch that puts them on the public website:
 * `provider-visibility.ts` requires at least one approved, active offering
 * before a provider appears in Find a Trainer at all. Since 20-11-2026 it is
 * written by the Edit dialog's Services multi-select — admin choosing a
 * service *is* approving it — so there is no publish action any more.
 *
 * No `customPrice`: provider-set pricing went on 17-11-2026, and the column
 * went with it. The rate is `service.basePrice`, whoever delivers the session.
 */
export interface InstructorServiceArea {
  id: string;
  formattedAddress: string;
  area: string | null;
  city: string | null;
  pincode: string | null;
  /** The one the travel radius is measured from. */
  isBase: boolean;
  /** False when no active `ServiceArea` master row matches this area. */
  searchable: boolean;
  /** `dd-mm-yyyy HH:mm:ss` — hard rule 4. */
  addedAt: string;
}

/**
 * One availability range the provider saved on trainer app page 67 — a From/To
 * span, the weekdays inside it that are on, and the time slots those days
 * carry. Ranges add up: a day covered twice is bookable in both windows.
 *
 * Every string arrives formatted from the API (`dd-mm-yyyy` dates, `09:00 AM`
 * times) — nothing here is parsed or constructed, hard rule 4.
 */
export interface InstructorAvailabilityRange {
  rangeId: string;
  fromDate: string;
  /** Null only for the legacy open-ended rows seeded before 02-12-2026. */
  toDate: string | null;
  /** `Mon`, `Tue` … already named by the API. */
  weekdayLabels: string[];
  slots: { startTime: string; endTime: string }[];
  /** Where the range sits against today in Asia/Kolkata. */
  state: 'ACTIVE' | 'UPCOMING';
}

export interface InstructorAvailability {
  /**
   * True when the trainer has ever saved a range, expired ones included —
   * what tells "never published" apart from "everything they set has run out".
   */
  everPublished: boolean;
  /** Current and upcoming only. Expired ranges are not sent. */
  ranges: InstructorAvailabilityRange[];
}

export interface InstructorOffering {
  id: string;
  level: string;
  isActive: boolean;
  approvedAt: string | null;
  createdAt: string;
  service: {
    id: string;
    name: string;
    basePrice: string;
    durationMin: number;
    isActive: boolean;
    category: { id: string; name: string } | null;
  };
}

/**
 * Where the provider is paid (client, 24-12-2026). UPI or a bank account, never
 * both: the side not chosen is null. Null altogether until they save one.
 */
export interface InstructorBankAccount {
  payoutMethod: 'UPI' | 'BANK';
  holderName: string | null;
  bankName: string | null;
  /** In full. Null with `accountNumberError` when it cannot be decrypted. */
  accountNumber: string | null;
  accountNumberError?: string;
  ifsc: string | null;
  accountType: 'SAVINGS' | 'CURRENT' | null;
  upiId: string | null;
}

/**
 * `GET :id` — the whole applicant file, which is what the View dialog renders
 * (client, 20-11-2026: "show all information there in compact format").
 *
 * Every date here arrives already `dd-mm-yyyy` (hard rule 4, formatted by
 * `instructor-view.ts` on the way out), so the screen prints these strings
 * and must never put one through `new Date()`.
 */
export interface InstructorDetail extends Instructor {
  bio: string | null;
  dob: string | null;
  photoUrl: string | null;
  /** The wizard's address page — the **permanent** address since 01-12-2026. */
  addressLine: string | null;
  landmark: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  /**
   * The current (correspondence) address, resolved by the API: while
   * `currentSameAsPermanent` is true this block **is** the permanent address,
   * so the panel prints it without repeating the fallback.
   */
  currentSameAsPermanent: boolean;
  currentAddress: {
    addressLine: string | null;
    landmark: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
  } | null;
  /** Ops-only. No customer surface is given these. */
  emergencyContactName: string | null;
  emergencyContactRelation: string | null;
  emergencyContactMobile: string | null;
  clientsTrainedBand: string | null;
  /** Written only by trainers who registered before 03-12-2026. */
  serviceLocality: string | null;
  /**
   * The areas the provider picked from the Google search on page 18
   * (03-12-2026). `searchable: false` means no `ServiceArea` master row matches
   * it, so customer search cannot surface the provider there yet — admin's cue
   * to add the area.
   */
  serviceAreas: InstructorServiceArea[];
  /**
   * The working hours the provider set on page 67 (client, 04-12-2026).
   * Read-only on this screen — the provider owns their hours, admin reviews
   * them. An empty `ranges` is why a trainer cannot be booked at all.
   */
  availability: InstructorAvailability;
  homeBaseLat: string | null;
  homeBaseLng: string | null;
  offerings: InstructorOffering[];
  documents: InstructorDocument[];
  bankAccount: InstructorBankAccount | null;
  /** Why `APPROVED` is or is not available, straight from the calculator. */
  approval: { ok: boolean; reasons: string[] };
  /** The page-16 pick and the commission it suggests (client, 02-12-2026). */
  experience: ExperienceView;
  /** Every option, for the correction dropdown. */
  experienceOptions: ExperienceOptionRow[];
  allowedStages: OnboardingStage[];
  /** `dd-mm-yyyy` the training questions were passed; null while pending. */
  trainingCompletedAt: string | null;
  upcomingSessions: number;
  /** What the applicant still owes, from the shared onboarding calculator. */
  onboarding: {
    progressPercent: number;
    missingDocuments: string[];
    unverifiedDocuments: string[];
    expiredDocuments: string[];
    missingProfileFields: string[];
    codeOfConductAccepted: boolean;
    blockedBy: string[];
  };
}

export interface InstructorListQuery extends ListQuery {
  stage?: OnboardingStage | '';
  kycStatus?: KycStatus | '';
  status?: InstructorStatus | '';
  branchId?: string;
}
