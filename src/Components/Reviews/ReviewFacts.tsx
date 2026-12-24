import type { Review } from '../../Services/reviews.api';
import { ddMmYyyy } from '../../Services/date';

/** The whole review, uncut, as the Moderate dialog shows it. */
const ReviewFacts = ({ review }: { review: Review }) => (
  <table className='table'>
    <tbody>
      <tr>
        <th scope='row'>Customer</th>
        <td>{review.customerName ?? '—'}</td>
      </tr>
      <tr>
        <th scope='row'>Trainer</th>
        <td>{review.instructorName ?? '—'}</td>
      </tr>
      <tr>
        <th scope='row'>Session</th>
        <td>
          {review.session
            ? ddMmYyyy(review.session.sessionDate)
            : '—'}
        </td>
      </tr>
      <tr>
        <th scope='row'>Rating</th>
        <td>{`${review.overallRating} / 5`}</td>
      </tr>
      <tr>
        <th scope='row'>Comment</th>
        <td>{review.comment ?? '—'}</td>
      </tr>
      {review.tags.length > 0 ? (
        <tr>
          <th scope='row'>Tags</th>
          <td>{review.tags.join(', ')}</td>
        </tr>
      ) : null}
      {review.confidentialNote ? (
        <tr>
          {/* Internal. The customer never sees this text. */}
          <th scope='row'>Private note</th>
          <td className='txt-danger'>{review.confidentialNote}</td>
        </tr>
      ) : null}
      {review.reply ? (
        <tr>
          <th scope='row'>Trainer reply</th>
          <td>{review.reply}</td>
        </tr>
      ) : null}
      {review.flagReason ? (
        <tr>
          <th scope='row'>Flagged for</th>
          <td>{review.flagReason}</td>
        </tr>
      ) : null}
      {review.hiddenReason ? (
        <tr>
          <th scope='row'>Hidden because</th>
          <td>{review.hiddenReason}</td>
        </tr>
      ) : null}
      {review.reports.length > 0 ? (
        <tr>
          <th scope='row'>Reports</th>
          <td>
            <ul className='mb-0'>
              {review.reports.map((rep) => (
                <li key={rep.id}>{rep.reason}</li>
              ))}
            </ul>
          </td>
        </tr>
      ) : null}
    </tbody>
  </table>
);

export default ReviewFacts;
