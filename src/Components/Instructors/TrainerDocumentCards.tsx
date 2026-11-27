// The document set as cards, with verify and reject — client, 26-11-2026,
// replacing the Documents dialog's table.
//
// This file is the grid and every request it makes; `TrainerDocumentCard`
// is the card itself, so neither runs past the project's 200-line limit.
//
// **Thumbnails are signed URLs, minted here.** `fileUrl` is a private object
// key and never leaves the API, so each image asks
// `GET :id/documents/:docId/url` once. Images only: a PDF has no inline
// preview and opens in a tab.
//
// A rejection must carry a remark — the API refuses without one, and the
// trainer is shown that text — so the card opens a box for it instead of the
// `window.prompt` the dialog used.

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import TrainerDocumentCard from './TrainerDocumentCard';
import TrainerImageModal from './TrainerImageModal';
import {
  instructorsApi,
  type InstructorDocument,
} from '../../Services/instructors.api';

const title = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');

const TrainerDocumentCards = ({
  instructorId,
  documents,
  onDone,
}: {
  instructorId: string;
  documents: InstructorDocument[];
  onDone: () => void;
}) => {
  /** Signed URL per document id, minted once and reused by the viewer. */
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [viewing, setViewing] = useState<InstructorDocument | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      for (const doc of documents) {
        if (doc.fileKind !== 'IMAGE') continue;
        const result = await instructorsApi.documentUrl(instructorId, doc.id);
        if (cancelled) return;
        if (result.ok && result.data?.url) {
          const { url } = result.data;
          setUrls((held) => ({ ...held, [doc.id]: url }));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [instructorId, documents]);

  const decide = useCallback(
    async (
      documentId: string,
      verifyStatus: 'VERIFIED' | 'REJECTED',
      remarks?: string,
    ) => {
      setSaving(true);
      const result = await instructorsApi.verifyDocument(
        instructorId,
        documentId,
        { verifyStatus, ...(remarks ? { remarks } : {}) },
      );
      setSaving(false);

      if (result.ok) {
        toast.success(result.message ?? 'Saved');
        onDone();
      } else {
        toast.error(result.error.message);
      }
    },
    [instructorId, onDone],
  );

  /**
   * A PDF has no inline preview, so it opens in a tab. The tab is claimed
   * **synchronously on the click**, before the request for the signed URL: a
   * browser only honours `window.open` while the gesture is live, and an
   * `await` spends it.
   */
  const openFile = (documentId: string) => {
    const tab = window.open('', '_blank');

    void (async () => {
      const result = await instructorsApi.documentUrl(instructorId, documentId);
      if (result.ok && result.data?.url) {
        if (tab) tab.location.href = result.data.url;
        else toast.error('Allow pop-ups for this site to view documents');
        return;
      }
      tab?.close();
      if (!result.ok) toast.error(result.error.message);
    })();
  };

  return (
    <section className='hf-view-section'>
      <h6 className='hf-view-heading'>{`Documents (${documents.length})`}</h6>

      {documents.length === 0 ? (
        <p className='f-light f-12 mb-0'>Nothing uploaded yet.</p>
      ) : (
        <div className='hf-doc-grid'>
          {documents.map((doc) => (
            <TrainerDocumentCard
              key={doc.id}
              doc={doc}
              src={urls[doc.id] ?? ''}
              saving={saving}
              onOpenImage={() => setViewing(doc)}
              onOpenFile={() => openFile(doc.id)}
              onVerify={() => void decide(doc.id, 'VERIFIED')}
              onReject={(remark) => void decide(doc.id, 'REJECTED', remark)}
            />
          ))}
        </div>
      )}

      <TrainerImageModal
        title={viewing ? title(viewing.docType) : ''}
        src={viewing ? (urls[viewing.id] ?? '') : ''}
        onClose={() => setViewing(null)}
      />
    </section>
  );
};

export default TrainerDocumentCards;
