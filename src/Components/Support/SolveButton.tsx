import { useState } from 'react';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import { supportApi, type SupportMessage } from '../../Services/support.api';

/** Mark as solved, and back to New. */
const SolveButton = ({
  row,
  onDone,
}: {
  row: SupportMessage;
  onDone: () => void;
}) => {
  const [saving, setSaving] = useState(false);
  const next = row.status === 'NEW' ? 'SOLVED' : 'NEW';

  const save = async () => {
    setSaving(true);
    const result = await supportApi.setStatus(row.id, next);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    toast.success(result.message ?? 'Saved');
    onDone();
  };

  return (
    <Btn
      attrBtn={{
        color: 'light',
        size: 'sm',
        disabled: saving,
        onClick: () => void save(),
      }}>
      {next === 'SOLVED' ? 'Mark as solved' : 'Mark as new'}
    </Btn>
  );
};

export default SolveButton;
