// Typed calls for /admin/content/*, matching the NestJS DTO in
// hello_fit_backend/src/modules/cms/dto/home-banner.dto.ts.
//
// PDF 6.11 Content Management. One record, no list and no create: the client
// asked for one home banner and no slider (02-12-2026), so there is nothing
// here to paginate and no `id` to pass anywhere.
//
// The image is its own pair of calls because it is its own request — a 5 MB
// file has no business riding along with every wording change.

import { api } from './api';

/** Exactly what `cms.view.ts` returns, both to this panel and to the site. */
export interface HomeBanner {
  subTitle: string;
  titleLine1: string;
  titleLine2: string | null;
  titleHighlight: string | null;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  reviewText: string | null;
  reviewStars: number;
  sideSubTitle: string | null;
  sideTitleLine1: string | null;
  sideTitleLine2: string | null;
  sideDescription: string | null;
  imageUrl: string | null;
  isActive: boolean;
  /** `dd-mm-yyyy HH:mm:ss`, formatted by the API. Never parsed here. */
  updatedAt: string;
  updatedByName: string | null;
}

/** The form's own shape: every field a string, the way an input holds it. */
export type HomeBannerForm = Omit<
  HomeBanner,
  'imageUrl' | 'updatedAt' | 'updatedByName' | 'reviewStars' | 'isActive'
> & { reviewStars: string; isActive: boolean };

/**
 * Record → form. The nulls become empty strings because an input cannot hold
 * null, and the screen must not turn a cleared field into the word "null".
 */
export const toBannerForm = (banner: HomeBanner): HomeBannerForm => ({
  subTitle: banner.subTitle,
  titleLine1: banner.titleLine1,
  titleLine2: banner.titleLine2 ?? '',
  titleHighlight: banner.titleHighlight ?? '',
  description: banner.description,
  primaryLabel: banner.primaryLabel,
  primaryHref: banner.primaryHref,
  secondaryLabel: banner.secondaryLabel ?? '',
  secondaryHref: banner.secondaryHref ?? '',
  reviewText: banner.reviewText ?? '',
  reviewStars: String(banner.reviewStars),
  sideSubTitle: banner.sideSubTitle ?? '',
  sideTitleLine1: banner.sideTitleLine1 ?? '',
  sideTitleLine2: banner.sideTitleLine2 ?? '',
  sideDescription: banner.sideDescription ?? '',
  isActive: banner.isActive,
});

const BASE = '/admin/content/home-banner';

export const cmsApi = {
  homeBanner: {
    get: () => api.get<HomeBanner>(BASE),
    /** A replace: send every field, every time. */
    save: (body: Record<string, unknown>) => api.put<HomeBanner>(BASE, body),
    reset: () => api.post<HomeBanner>(`${BASE}/reset`),
    uploadImage: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api.upload<HomeBanner>(`${BASE}/image`, form);
    },
    removeImage: () => api.delete<HomeBanner>(`${BASE}/image`),
  },
};
