// The trainer review screen — client, 26-11-2026: "make view page not popup".
//
// A route, not a dialog: `/management/instructors/:id` renders inside the
// shell, so the sidebar and header stay and the reviewer can bookmark or
// share one applicant. It replaces four dialogs at once — View, Documents,
// Edit and Stage — which is why the row menu is now a single View icon.
//
// The page reads top to bottom the way the decision is made: the record, then
// the documents that prove it, then the services being granted, then Approve
// or Reject. Every section re-reads this one detail call when it changes
// something, so the chips at the top can never disagree with the section that
// moved them.

import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardBody, Col, Container, Row } from 'reactstrap';
import { toast } from 'react-toastify';
import { Breadcrumbs, Btn } from '../../AbstractElements';
import StatusBadge from '../Common/StatusBadge';
import { ProfileFacts, OnboardingFacts } from './TrainerFacts';
import TrainerBankFacts from './TrainerBankFacts';
import TrainerDocumentCards from './TrainerDocumentCards';
import TrainerExperiencePanel from './TrainerExperiencePanel';
import TrainerAvailability from './TrainerAvailability';
import TrainerServiceAreas from './TrainerServiceAreas';
import TrainerServicesPanel from './TrainerServicesPanel';
import TrainerDecision from './TrainerDecision';
import TrainerRulesSignature from './TrainerRulesSignature';
import type { BadgeTone } from '../Common/StatusBadge';
import {
  instructorsApi,
  type InstructorDetail as Detail,
} from '../../Services/instructors.api';

const title = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');

const KYC_TONE: Record<string, BadgeTone> = {
  NOT_SUBMITTED: 'light-secondary',
  PENDING: 'light-warning',
  VERIFIED: 'light-success',
  REJECTED: 'light-danger',
};

const STATUS_TONE: Record<string, BadgeTone> = {
  ACTIVE: 'light-success',
  SUSPENDED: 'light-warning',
  BLACKLISTED: 'light-danger',
};

/** The name's initials, for the avatar when no photo was uploaded. */
const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

const TrainerDetail = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [row, setRow] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);

  const read = useCallback(async () => {
    setLoading(true);
    const result = await instructorsApi.get(id);
    setLoading(false);
    if (result.ok) setRow(result.data);
    else toast.error(result.error.message);
  }, [id]);

  // An effect here, unlike in the dialogs this replaces: the page is one
  // record, so it is one request, and the id comes from the URL.
  useEffect(() => {
    void read();
  }, [read]);

  const heading = row?.name || row?.user.mobile || 'Trainer';

  return (
    <Fragment>
      <Breadcrumbs mainTitle={heading} parent='Management' title='Trainers' />
      <Container fluid={true}>
        <Row>
          <Col sm='12'>
            <Card>
              <CardBody>
                {loading || !row ? (
                  <p className='mb-0'>
                    {loading ? 'Loading…' : 'This trainer could not be opened.'}
                  </p>
                ) : (
                  <Fragment>
                    <header className='hf-view-head'>
                      {row.photoUrl ? (
                        <img
                          className='hf-view-avatar'
                          src={row.photoUrl}
                          alt=''
                        />
                      ) : (
                        <span className='hf-view-avatar hf-view-avatar-text'>
                          {initials(row.name)}
                        </span>
                      )}
                      <div className='hf-view-ident'>
                        <strong>{row.name || '—'}</strong>
                        <span className='f-light f-12'>{row.user.mobile}</span>
                      </div>
                      <div className='hf-view-tags'>
                        <StatusBadge tone='light-primary'>
                          {title(row.onboardingStage)}
                        </StatusBadge>
                        <StatusBadge
                          tone={STATUS_TONE[row.status] ?? 'light-dark'}>
                          {title(row.status)}
                        </StatusBadge>
                        <StatusBadge
                          tone={KYC_TONE[row.kycStatus] ?? 'light-dark'}>
                          {`KYC ${title(row.kycStatus)}`}
                        </StatusBadge>
                      </div>
                    </header>

                    <ProfileFacts row={row} />
                    {/* The provider's own Google-picked areas (03-12-2026) —
                        a list now, so it cannot be a fact row above. */}
                    <TrainerServiceAreas rows={row.serviceAreas} />
                    {/* The hours they set on page 67 (04-12-2026) — read
                        directly under the areas, since "where" and "when" are
                        the two halves of whether they can be booked. */}
                    <TrainerAvailability rows={row.availability} />
                    <TrainerBankFacts account={row.bankAccount} />
                    <OnboardingFacts row={row} />
                    <TrainerDocumentCards
                      instructorId={row.id}
                      documents={row.documents}
                      onDone={() => void read()}
                    />
                    <TrainerRulesSignature instructorId={row.id} />
                    {/* Before Services and the decision: the pick is what
                        makes the certificates mandatory, so it is settled
                        while the documents are still on screen. */}
                    <TrainerExperiencePanel
                      row={row}
                      onDone={() => void read()}
                    />
                    <TrainerServicesPanel row={row} onDone={() => void read()} />
                    <TrainerDecision row={row} onDone={() => void read()} />
                  </Fragment>
                )}

                <div className='hf-view-section'>
                  <Link to='/management/instructors'>
                    <Btn attrBtn={{ color: 'light', size: 'sm' }}>
                      Back to trainers
                    </Btn>
                  </Link>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </Fragment>
  );
};

export default TrainerDetail;
