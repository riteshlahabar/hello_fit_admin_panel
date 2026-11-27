// The row's only action — client, 26-11-2026: "yes only keep view icon".
//
// Documents, Edit and Stage all left the row menu the day the review page
// landed, because the page holds every one of them. With one action left
// there is nothing to put in a dropdown, so this renders as a plain icon
// button in the Action column.

import { Link } from 'react-router-dom';
import { Eye } from 'react-feather';

const TrainerViewLink = ({ id, name }: { id: string; name: string }) => (
  <Link
    to={`/management/instructors/${id}`}
    className='hf-row-view'
    title={`Open ${name}`}
    aria-label={`Open ${name}`}>
    <Eye size={16} />
  </Link>
);

export default TrainerViewLink;
