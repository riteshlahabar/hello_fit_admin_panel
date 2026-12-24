// The trainer's signature on the Rules & Regulations, given on the last step
// of registration (client, 24-12-2026). View only: nothing here can be edited.

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  rulesSignatureApi,
  type RulesSignature,
} from '../../Services/rulesSignature.api';

const TrainerRulesSignature = ({ instructorId }: { instructorId: string }) => {
  /** `undefined` until the API answers; null is its answer for "not signed". */
  const [signature, setSignature] = useState<RulesSignature | null>();

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await rulesSignatureApi.get(instructorId);
      if (cancelled) return;
      if (result.ok) setSignature(result.data);
      else toast.error(result.error.message);
    })();
    return () => {
      cancelled = true;
    };
  }, [instructorId]);

  return (
    <section className='hf-view-section'>
      <h6 className='hf-view-heading'>Rules &amp; Regulations</h6>

      {signature === undefined ? null : signature === null ? (
        <p className='f-light f-12 mb-0'>Not signed</p>
      ) : (
        <>
          <img
            className='border rounded bg-white d-block mw-100'
            style={{ maxHeight: 140 }}
            src={signature.url}
            alt='Signature of the trainer'
          />
          <p className='f-light f-12 mt-2 mb-0'>
            {`Signed on ${signature.signedAt}`}
          </p>
        </>
      )}
    </section>
  );
};

export default TrainerRulesSignature;
