// Previous / Next under the table -- CrudPage's pagination strip, same markup.

import { Pagination, PaginationItem, PaginationLink } from 'reactstrap';
import type { PageMeta } from '../../Services/masters.api';

interface Props {
  meta: PageMeta;
  onPage: (page: number) => void;
}

const QuestionPager = ({ meta, onPage }: Props) =>
  meta.pages > 1 ? (
    <div className='d-flex justify-content-between align-items-center hf-crud-foot'>
      <span className='f-light'>
        {meta.total} total · page {meta.page} of {meta.pages}
      </span>
      <Pagination className='mb-0'>
        <PaginationItem disabled={meta.page <= 1}>
          <PaginationLink onClick={() => onPage(Math.max(1, meta.page - 1))}>Previous</PaginationLink>
        </PaginationItem>
        <PaginationItem disabled={meta.page >= meta.pages}>
          <PaginationLink onClick={() => onPage(Math.min(meta.pages, meta.page + 1))}>Next</PaginationLink>
        </PaginationItem>
      </Pagination>
    </div>
  ) : null;

export default QuestionPager;
