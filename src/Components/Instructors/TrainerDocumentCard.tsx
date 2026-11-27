// One document card on the trainer review page — client, 26-11-2026.
//
// Its own file because the grid around it mints the signed URLs and this is
// the card: the preview, the facts, and the two decisions. Nothing here
// talks to the API; the grid owns every request, so a card cannot get out of
// step with the page's own reload.
//
// The reject box lives in the card's own state: only one card is ever being
// rejected, and keeping it here means cancelling a rejection cannot touch
// the card next to it.

import { Fragment, useState } from 'react';
import { Input } from 'reactstrap';
import { Btn } from '../../AbstractElements';
import StatusBadge from '../Common/StatusBadge';
import type { BadgeTone } from '../Common/StatusBadge';
import { docLabel, statusLabel } from './documentLabels';
import type { InstructorDocument } from '../../Services/instructors.api';

const DOC_TONE: Record<string, BadgeTone> = {
  PENDING: 'light-warning',
  VERIFIED: 'light-success',
  REJECTED: 'light-danger',
};

const TrainerDocumentCard = ({
  doc,
  src,
  saving,
  onOpenImage,
  onOpenFile,
  onVerify,
  onReject,
}: {
  doc: InstructorDocument;
  /** The signed URL, once the grid has it. Empty until then. */
  src: string;
  saving: boolean;
  onOpenImage: () => void;
  onOpenFile: () => void;
  onVerify: () => void;
  onReject: (remark: string) => void;
}) => {
  const [rejecting, setRejecting] = useState(false);
  const [remark, setRemark] = useState('');

  const close = () => {
    setRejecting(false);
    setRemark('');
  };

  return (
    <article className='hf-doc-card'>
      {doc.fileKind === 'IMAGE' && src ? (
        <button
          type='button'
          className='hf-doc-thumb'
          onClick={onOpenImage}
          aria-label={`Open ${docLabel(doc.docType)} full size`}>
          <img src={src} alt='' />
        </button>
      ) : (
        <button
          type='button'
          className='hf-doc-thumb hf-doc-thumb-file'
          onClick={onOpenFile}>
          {doc.fileKind === 'PDF' ? 'PDF' : 'File'}
        </button>
      )}

      <div className='hf-doc-meta'>
        <strong>{docLabel(doc.docType)}</strong>
        <StatusBadge tone={DOC_TONE[doc.verifyStatus] ?? 'light-dark'}>
          {statusLabel(doc.verifyStatus)}
        </StatusBadge>
      </div>

      {/* Number and Expires were dropped from the card on 27-11-2026 (client):
          the reviewer reads both off the document image itself, and two "—"
          lines on every card was all the pair showed for most types. They are
          still on `InstructorDocument` for the expiry job. */}

      {/* Why it was rejected is the line the trainer was sent, so it stays on
          the card rather than behind a hover. */}
      {doc.remarks ? <p className='hf-doc-remark'>{doc.remarks}</p> : null}

      {rejecting ? (
        <Fragment>
          <Input
            type='textarea'
            rows={2}
            bsSize='sm'
            placeholder='Why is this being rejected?'
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
          />
          <div className='hf-doc-actions'>
            <Btn
              attrBtn={{
                color: 'danger',
                size: 'sm',
                disabled: saving || remark.trim().length < 3,
                onClick: () => {
                  onReject(remark.trim());
                  close();
                },
              }}>
              Confirm reject
            </Btn>
            <Btn attrBtn={{ color: 'light', size: 'sm', onClick: close }}>
              Cancel
            </Btn>
          </div>
        </Fragment>
      ) : (
        <div className='hf-doc-actions'>
          <Btn
            attrBtn={{
              color: 'success',
              size: 'sm',
              disabled: saving,
              onClick: onVerify,
            }}>
            Verify
          </Btn>
          <Btn
            attrBtn={{
              color: 'danger',
              size: 'sm',
              outline: true,
              onClick: () => setRejecting(true),
            }}>
            Reject
          </Btn>
        </div>
      )}
    </article>
  );
};

export default TrainerDocumentCard;
