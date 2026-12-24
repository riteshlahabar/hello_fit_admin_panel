// Catalog → Training Questions (client, 24-12-2026). A trainer answers the
// active ones in the trainer app after approval; availability opens once every
// answer is right. Same page as Mandatory Questions, with its own columns.

import { Fragment, useState } from 'react';
import { Card, CardHeader, Col, Container, Row } from 'reactstrap';
import { Breadcrumbs, Btn, H3 } from '../../AbstractElements';
import ConfirmModal from '../Common/ConfirmModal';
import ImportExport from '../Common/ImportExport';
import QuestionPager from '../Questions/QuestionPager';
import { trainingQuestionsApi, type TrainingQuestion } from '../../Services/trainingQuestions.api';
import TrainingFilterBar from './TrainingFilterBar';
import TrainingQuestionDialog from './TrainingQuestionDialog';
import TrainingQuestionTable from './TrainingQuestionTable';
import { useTrainingQuestions } from './useTrainingQuestions';

const TrainingQuestions = () => {
  const list = useTrainingQuestions();
  // `undefined` closed, `null` adding, a row editing.
  const [dialog, setDialog] = useState<TrainingQuestion | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<TrainingQuestion | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const done = await list.remove(deleting);
    setBusy(false);
    if (done) setDeleting(null);
  };

  return (
    <Fragment>
      <Breadcrumbs mainTitle='Training Questions' parent='Catalog' title='Training Questions' />
      <Container fluid>
        <Row>
          <Col sm='12'>
            <Card>
              <CardHeader>
                <Row className='align-items-center'>
                  <Col md='3'><H3>Training Questions</H3></Col>
                  <Col md='9'>
                    <div className='d-flex flex-wrap gap-2 justify-content-md-end align-items-center'>
                      <TrainingFilterBar value={list.filters} onChange={list.changeFilters} />
                      <ImportExport
                        exportUrl={(format) => trainingQuestionsApi.exportUrl(format, list.query)}
                        importUrl={trainingQuestionsApi.importUrl}
                        fileBase='training-questions'
                        onImported={() => void list.refresh()}
                      />
                      <Btn attrBtn={{ color: 'primary', size: 'sm', onClick: () => setDialog(null) }}>
                        Add Question
                      </Btn>
                    </div>
                  </Col>
                </Row>
              </CardHeader>
              <TrainingQuestionTable
                rows={list.rows} loading={list.loading} error={list.error}
                sortBy={list.sortBy} sortDir={list.sortDir} onSort={list.sort}
                onEdit={(r) => setDialog(r)} onDelete={setDeleting}
                onToggle={(r) => void list.toggleActive(r)}
              />
              <QuestionPager meta={list.meta} onPage={list.setPage} />
            </Card>
          </Col>
        </Row>
      </Container>

      {dialog !== undefined ? (
        <TrainingQuestionDialog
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
        Delete &ldquo;{deleting?.question}&rdquo;? Trainers are no longer asked it.
      </ConfirmModal>
    </Fragment>
  );
};

export default TrainingQuestions;
