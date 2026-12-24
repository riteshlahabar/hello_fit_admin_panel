// The "On home page" box on Customer Reviews (client, 24-12-2026): ticked =
// shown in the website home page's "What our clients say" section. Saves on
// click; a refused save puts the box back and says why.

import { useContext, useState } from 'react';
import { Input } from 'reactstrap';
import { toast } from 'react-toastify';
import AuthContext from '../../_helper/Auth';
import {
  reviewsApi,
  type HomePageState,
  type Review,
} from '../../Services/reviews.api';

const HomePageCheckbox = ({ review }: { review: Review }) => {
  const { can } = useContext(AuthContext);
  // The row is only re-read with the whole page, so the cell keeps the answer.
  const [saved, setSaved] = useState<HomePageState>(review);
  const [pending, setPending] = useState<boolean | null>(null);

  const blocked = !can('reviews:approve')
    ? 'You do not have permission to change this'
    : saved.homeBlockedReason;

  const change = async (next: boolean) => {
    setPending(next);
    const result = await reviewsApi.setOnHomePage(
      review.id,
      next,
      saved.updatedAt,
    );
    if (result.ok) {
      setSaved(result.data);
      toast.success(result.message ?? 'Saved');
    } else {
      toast.error(result.error.message);
    }
    setPending(null);
  };

  return (
    // The tooltip is on the wrapper: a disabled box gets no mouse events.
    <span className='hf-home-check' title={blocked ?? undefined}>
      <Input
        type='checkbox'
        checked={pending ?? saved.onHomePage}
        disabled={pending !== null || blocked !== null}
        onChange={(e) => void change(e.target.checked)}
        aria-label={`Show on home page: ${review.customerName || 'customer'}'s review, booking ${review.booking?.code ?? ''}`}
      />
    </span>
  );
};

export default HomePageCheckbox;
