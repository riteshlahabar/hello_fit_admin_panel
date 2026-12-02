// What the website will show, drawn from the form as it is being typed.
//
// Deliberately a scaled-down copy of the site's hero rather than an iframe:
// the panel and the site are different origins behind different servers, and
// a live frame would need the site running to be of any use. This is close
// enough to answer the only question the administrator has — "does my
// wording fit?" — and it updates as they type.
//
// The search bar is not drawn. It is not editable, and showing a control
// nobody can change invites the question of why.

import type { HomeBannerForm } from '../../Services/cms.api';

export interface BannerPreviewProps {
  form: HomeBannerForm;
  imageUrl: string | null;
}

const BannerPreview = ({ form, imageUrl }: BannerPreviewProps) => {
  const stars = Math.min(5, Math.max(0, Number(form.reviewStars) || 0));

  return (
    <div className='hf-banner-preview'>
      <div
        className='hf-preview-stage'
        style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}>
        <div className='hf-preview-shade' />

        <div className='hf-preview-copy'>
          <span className='hf-preview-eyebrow'>{form.subTitle}</span>
          <h3>
            {form.titleLine1}
            {form.titleLine2 ? (
              <>
                <br />
                {form.titleLine2}
              </>
            ) : null}
            {form.titleHighlight ? (
              <>
                <br />
                <em>{form.titleHighlight}</em>
              </>
            ) : null}
          </h3>
          <p>{form.description}</p>

          <div className='hf-preview-buttons'>
            {form.primaryLabel ? (
              <span className='hf-preview-btn primary'>{form.primaryLabel} ↗</span>
            ) : null}
            {form.secondaryLabel ? (
              <span className='hf-preview-btn light'>▶ {form.secondaryLabel}</span>
            ) : null}
          </div>

          {form.reviewText || stars > 0 ? (
            <div className='hf-preview-review'>
              <span className='hf-preview-stars'>{'★'.repeat(stars)}</span>
              <span>{form.reviewText}</span>
            </div>
          ) : null}
        </div>

        <div className='hf-preview-side'>
          <span className='hf-preview-kicker'>{form.sideSubTitle}</span>
          <strong>
            {form.sideTitleLine1}
            {form.sideTitleLine2 ? (
              <>
                <br />
                {form.sideTitleLine2}
              </>
            ) : null}
          </strong>
          <span>{form.sideDescription}</span>
        </div>
      </div>
    </div>
  );
};

export default BannerPreview;
