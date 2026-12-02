// The banner photograph: choose a file, see it, replace it, remove it.
//
// Its own card and its own request. A 5 MB upload has no business riding
// along with a wording change, and the API agrees — the image is two routes
// of its own (`POST`/`DELETE .../home-banner/image`).
//
// The type and size are checked here *and* on the server. Here so the
// administrator learns in the file picker rather than after a 5 MB upload;
// there because a browser check is a convenience, not a guard.

import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import { cmsApi, type HomeBanner } from '../../Services/cms.api';

const ACCEPT = 'image/jpeg,image/png,image/webp';
const MAX_BYTES = 5 * 1024 * 1024;

export interface BannerImageProps {
  imageUrl: string | null;
  /** Hands the saved record back, so the screen keeps one source of truth. */
  onSaved: (banner: HomeBanner) => void;
}

const BannerImage = ({ imageUrl, onSaved }: BannerImageProps) => {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (file: File | undefined) => {
    if (!file) return;

    if (!ACCEPT.split(',').includes(file.type)) {
      toast.error('The banner image must be a JPG, PNG or WEBP file');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('The banner image must be 5 MB or smaller');
      return;
    }

    setBusy(true);
    const result = await cmsApi.homeBanner.uploadImage(file);
    setBusy(false);
    if (picker.current) picker.current.value = '';

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    onSaved(result.data);
    toast.success('Banner image updated');
  };

  const remove = async () => {
    setBusy(true);
    const result = await cmsApi.homeBanner.removeImage();
    setBusy(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    onSaved(result.data);
    toast.success('Banner image removed');
  };

  return (
    <div className='hf-banner-section'>
      <h6>
        Banner image<span className='hf-required'> *</span>
      </h6>
      <p className='hf-banner-hint'>
        The photograph behind the headline. JPG, PNG or WEBP, up to 5 MB —
        1920×1080 or wider reads best. With none, the website keeps its
        built-in picture.
      </p>

      <div className='hf-banner-image'>
        {imageUrl ? (
          <img src={imageUrl} alt='Website home banner' />
        ) : (
          <div className='hf-banner-image-empty'>No image uploaded</div>
        )}
      </div>

      <input
        ref={picker}
        type='file'
        accept={ACCEPT}
        className='d-none'
        onChange={(e) => void choose(e.target.files?.[0])}
      />

      <div className='d-flex gap-2 mt-2'>
        <Btn
          attrBtn={{
            color: 'primary',
            size: 'sm',
            type: 'button',
            disabled: busy,
            onClick: () => picker.current?.click(),
          }}>
          {imageUrl ? 'Replace image' : 'Upload image'}
        </Btn>
        {imageUrl ? (
          <Btn
            attrBtn={{
              color: 'light',
              size: 'sm',
              type: 'button',
              disabled: busy,
              onClick: () => void remove(),
            }}>
            Remove
          </Btn>
        ) : null}
      </div>
    </div>
  );
};

export default BannerImage;
