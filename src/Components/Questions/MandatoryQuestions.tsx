// Catalog → Mandatory Questions (client docx "Mandatory Questioner",
// 10-12-2026). The admin keeps one common questionnaire for every service:
// BEFORE_TRAINER questions are asked before the customer sees trainers,
// AFTER_BOOKING ones once the booking is made. A "Yes" to a question that
// carries tiers narrows the list to those experience tiers.
//
// Not a CrudPage: that engine has no options-list field, no per-field server
// errors and no move rows. Same markup and classes, so it reads the same.

import { Fragment, useMemo, useState } from 'react';
import { Card, CardHeader, Col, Container, Row } from 'reactstrap';
import { Breadcrumbs, Btn, H3 } from '../../AbstractElements';
import ConfirmModal from '../Common/ConfirmModal';
import ImportExport from '../Common/ImportExport';
import { questionsApi, type Question } from '../../Services/questions.api';
import QuestionDialog from './QuestionDialog';
import QuestionFilterBar from './QuestionFilterBar';
import QuestionPager from './QuestionPager';
import QuestionTable from './QuestionTable';
import { useQuestions } from './useQuestions';

const MandatoryQuestions = () => {
  const list = useQuestions();
  // `undefined` closed, `null` adding, a row editing.
  const [dialog, setDialog] = useState<Question | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Question | null>(null);
  const [busy, setBusy] = useState(false);

  // First and last of each stage, so the menu greys out a move that cannot
  // happen. Only known when one page holds the whole list.
  const ends = useMemo(() => {
    if (!list.canMove) return null;
    const first = new Set<string>();
    const last = new Set<string>();
    if (list.meta.pages === 1 && !list.filters.search && !list.filters.active) {
      for (const stage of ['BEFORE_TRAINER', 'AFTER_BOOKING']) {
        const own = list.rows.filter((r) => r.stage === stage);
        if (own.length) {
          first.add(own[0].id);
          last.add(own[own.length - 1].id);
        }
      }
    }
    return { first, last };
  }, [list.canMove, list.meta.pages, list.rows, list.filters.search, list.filters.active]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const done = await list.remove(deleting);
    setBusy(false);
    if (done) setDeleting(null);
  };

  return (
    <Fragment>
      <Breadcrumbs mainTitle='Mandatory Questions' parent='Catalog' title='Mandatory Questions' />
      <Container fluid>
        <Row>
          <Col sm='12'>
            <Card>
              <CardHeader>
                <Row className='align-items-center'>
                  <Col md='3'><H3>Mandatory Questions</H3></Col>
                  <Col md='9'>
                    <div className='d-flex flex-wrap gap-2 justify-content-md-end align-items-center'>
                      <QuestionFilterBar value={list.filters} onChange={list.changeFilters} />
                      <ImportExport
                        exportUrl={(format) => questionsApi.exportUrl(format, list.query)}
                        importUrl={questionsApi.importUrl}
                        fileBase='mandatory-questions'
                        onImported={() => void list.refresh()}
                      />
                      <Btn attrBtn={{ color: 'primary', size: 'sm', onClick: () => setDialog(null) }}>
                        Add Question
                      </Btn>
                    </div>
                  </Col>
                </Row>
              </CardHeader>
              <QuestionTable
                rows={list.rows} loading={list.loading} error={list.error}
                sortBy={list.sortBy} sortDir={list.sortDir} onSort={list.sort} ends={ends}
                onEdit={(r) => setDialog(r)} onDelete={setDeleting}
                onMove={(r, d) => void list.move(r, d)}
              />
              <QuestionPager meta={list.meta} onPage={list.setPage} />
            </Card>
          </Col>
        </Row>
      </Container>

      {dialog !== undefined ? (
        <QuestionDialog
          key={dialog?.id ?? 'new'}
          editing={dialog}
          onClose={() => setDialog(undefined)}
          onSaved={() => {
            setDialog(undefined);
            void list.refresh();
          }}
        />
      ) : null}

      <ConfirmModal
        isOpen={deleting !== null} title='Delete question' confirmLabel='Delete' busy={busy}
        onConfirm={() => void confirmDelete()} onCancel={() => setDeleting(null)}>
        Delete &ldquo;{deleting?.question}&rdquo;? Customers stop seeing it; answers
        already given keep their wording.
      </ConfirmModal>
    </Fragment>
  );
};

export default MandatoryQuestions;
