// Where the trainer is paid, on the trainer review page — client, 24-12-2026:
// the number is encrypted in the database and shown to an admin in full.
//
// Read-only: the trainer owns these details and types them in the app.

import { Fact, Section } from './TrainerFacts';
import type { InstructorBankAccount } from '../../Services/instructors.api';

const TrainerBankFacts = ({
  account,
}: {
  account: InstructorBankAccount | null;
}) => {
  if (account?.payoutMethod === 'UPI') {
    return (
      <Section title='Bank account'>
        <Fact label='UPI ID' value={account.upiId} />
      </Section>
    );
  }

  return (
    <Section title='Bank account'>
      <Fact label='Account holder' value={account?.holderName} />
      <Fact label='Bank' value={account?.bankName} />
      <Fact
        label='Account number'
        value={account?.accountNumber ?? account?.accountNumberError}
      />
      <Fact label='IFSC' value={account?.ifsc} />
      <Fact
        label='Account type'
        value={
          account?.accountType &&
          (account.accountType === 'CURRENT' ? 'Current' : 'Savings')
        }
      />
    </Section>
  );
};

export default TrainerBankFacts;
