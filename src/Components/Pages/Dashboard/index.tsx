// Dashboard and summary (PDF 6.2) — /admin/dashboard/summary on the API.
//
// On Cuba's default-dashboard widgets (4.8.26 — src/Components/Dashboard/
// Default/WidgetsWraper.jsx and src/Components/Common/CommonWidgets/
// Widgets1.jsx for the count cards, LightCardBox.jsx for the small boxes).
// Classes, icons and structure are Cuba's.
//
// Two of Cuba's widget elements are deliberately dropped rather than filled:
// the `gros` percentage-change line and the per-widget "Daily / Weekly"
// dropdown. There is no period-over-period figure in the API and nothing to
// put in the dropdown, and inventing either would be inventing data.
//
// **The day is today, with a date selector** — client instruction,
// 11 Nov 2026. Customer and instructor counts are platform totals and do not
// move with it; bookings, sessions and payments do. Statuses are the six main
// ones, also per that instruction — the API rolls the three cancellation and
// two no-show variants up.
//
// Every tile is a link into the menu that owns those rows, which is 6.2's
// "selecting a dashboard item opens the relevant management section".

import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, CardHeader, Col, Container, Input, Row } from 'reactstrap';
import { Breadcrumbs, H4, H5, H6 } from '../../../AbstractElements';
import SvgIcon from '../../Common/Component/SvgIcon';
import {
  dashboardApi,
  type DashboardSummary,
} from '../../../Services/dashboard.api';
import { ddMmYyyy, istDayInput } from '../../../Services/date';

/**
 * Today in **Asia/Kolkata**, which is the day the API counts too. It read the
 * browser's own zone until 02-12-2026.
 */
const todayValue = () => istDayInput();

const money = (value: string | number) => `₹${Number(value).toFixed(2)}`;

interface TileProps {
  title: string;
  total: string | number;
  color: string;
  icon: string;
  to: string;
  hint?: string;
}

/** Cuba's Widgets1 card, minus the growth line it has no figure for. */
const Tile = ({ title, total, color, icon, to, hint }: TileProps) => (
  <Link to={to}>
    <Card className='widget-1'>
      <CardBody>
        <div className='widget-content'>
          <div className={`widget-round ${color}`}>
            <div className='bg-round'>
              <SvgIcon className='svg-fill' iconId={icon} />
              <SvgIcon className='half-circle svg-fill' iconId='halfcircle' />
            </div>
          </div>
          <div>
            <H4>{total}</H4>
            <span className='f-light'>{title}</span>
          </div>
        </div>
        {hint ? <div className='f-light f-12'>{hint}</div> : null}
      </CardBody>
    </Card>
  </Link>
);

/** Cuba's LightCardBox, minus its dropdown. */
const CountBox = ({
  title,
  value,
  icon,
  to,
}: {
  title: string;
  value: string | number;
  icon: string;
  to: string;
}) => (
  <Col xs='6' md='4' xxl='2' className='mb-3'>
    <Link to={to}>
      <div className='light-card balance-card widget-hover'>
        <div className='svg-box'>
          <SvgIcon className='svg-fill' iconId={icon} />
        </div>
        <div>
          <span className='f-light'>{title}</span>
          <H6 attrH6={{ className: 'mt-1 mb-0' }}>{value}</H6>
        </div>
      </div>
    </Link>
  </Col>
);

const Dashboard = () => {
  const [date, setDate] = useState(todayValue());
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      const result = await dashboardApi.summary(date, signal);
      if (signal?.aborted) return;
      if (result.ok) {
        setSummary(result.data);
        setError(null);
      } else {
        setError(result.error.message);
      }
      setLoading(false);
    },
    [date],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const customers = summary?.customers;
  const instructors = summary?.instructors;
  const sessions = summary?.sessions.byStatus;
  const payments = summary?.payments;
  const byPayment = summary?.bookings.byPaymentStatus;
  // In full or in part: a booking leaves the Paid tile either way.
  const refunded = byPayment && byPayment.REFUNDED + byPayment.PARTIALLY_REFUNDED;
  // Every payment that was taken, refunded since or not: refunds have their own tile.
  const captured = payments && [
    payments.CAPTURED,
    payments.PARTIALLY_REFUNDED,
    payments.REFUNDED,
  ];
  const dash = (value: number | undefined) => (value === undefined ? '—' : value);

  return (
    <Fragment>
      <Breadcrumbs mainTitle='Dashboard' parent='HelloFit' title='Dashboard' />
      <Container fluid={true}>
        {error ? (
          <Row>
            <Col sm='12'>
              <Card>
                <CardBody className='txt-danger'>{error}</CardBody>
              </Card>
            </Col>
          </Row>
        ) : null}

        {/* Platform totals — 6.2's first three bullets. Not date-filtered. */}
        <Row className='widget-grid'>
          <Col xl='3' sm='6' className='box-col-6'>
            <Tile
              title='Total customers'
              total={dash(customers?.total)}
              hint={
                customers
                  ? `${customers.active} active · ${customers.blocked} blocked`
                  : undefined
              }
              color='primary'
              icon='customers'
              to='/management/customers'
            />
          </Col>
          <Col xl='3' sm='6' className='box-col-6'>
            <Tile
              title='Total trainers'
              total={dash(instructors?.total)}
              hint={
                instructors
                  ? `${instructors.active} active · ${instructors.suspended} suspended`
                  : undefined
              }
              color='secondary'
              icon='user-visitor'
              to='/management/instructors'
            />
          </Col>
          <Col xl='3' sm='6' className='box-col-6'>
            <Tile
              title='Pending applications'
              total={dash(instructors?.pendingApplications)}
              hint={
                instructors ? `${instructors.kycPending} KYC awaiting review` : undefined
              }
              color='warning'
              icon='profile-check'
              to='/management/instructors'
            />
          </Col>
          <Col xl='3' sm='6' className='box-col-6'>
            <Tile
              title='Payments captured'
              total={
                captured
                  ? money(captured.reduce((sum, row) => sum + Number(row.amount), 0))
                  : '—'
              }
              hint={
                captured
                  ? `${captured.reduce((sum, row) => sum + row.count, 0)} on this day · ${payments.FAILED.count} failed`
                  : undefined
              }
              color='success'
              icon='income'
              to='/management/payments'
            />
          </Col>
        </Row>

        {/* The day: bookings raised, sessions scheduled, money moved. */}
        <Row>
          <Col sm='12'>
            <Card>
              <CardHeader className='card-no-border'>
                <div className='header-top'>
                  <H5>
                    {loading
                      ? 'Loading…'
                      : `Bookings and sessions · ${ddMmYyyy(summary?.date ?? date)}`}
                  </H5>
                  <Input
                    type='date'
                    value={date}
                    style={{ width: 'auto' }}
                    onChange={(e) => setDate(e.target.value || todayValue())}
                  />
                </div>
              </CardHeader>
              <CardBody className='pt-0'>
                <Row>
                  <CountBox
                    title='Bookings raised'
                    value={dash(summary?.bookings.total)}
                    icon='cart'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Paid'
                    value={dash(summary?.bookings.byPaymentStatus.PAID)}
                    icon='doller-return'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Unpaid'
                    value={dash(summary?.bookings.byPaymentStatus.UNPAID)}
                    icon='expense'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Refunded'
                    value={dash(refunded)}
                    icon='return-box'
                    to='/management/payments'
                  />
                  <CountBox
                    title='Sessions scheduled'
                    value={dash(summary?.sessions.total)}
                    icon='orders'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Transactions'
                    value={
                      payments
                        ? Object.values(payments).reduce((a, p) => a + p.count, 0)
                        : '—'
                    }
                    icon='new-order'
                    to='/management/payments'
                  />
                </Row>

                <Row>
                  <CountBox
                    title='Confirmed'
                    value={dash(sessions?.confirmed)}
                    icon='clock'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Assigned'
                    value={dash(sessions?.assigned)}
                    icon='profile-check'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='In progress'
                    value={dash(sessions?.inProgress)}
                    icon='24-hour'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Completed'
                    value={dash(sessions?.completed)}
                    icon='rate'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='Cancelled'
                    value={dash(sessions?.cancelled)}
                    icon='bin'
                    to='/management/bookings'
                  />
                  <CountBox
                    title='No-show'
                    value={dash(sessions?.noShow)}
                    icon='expense'
                    to='/management/bookings'
                  />
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </Fragment>
  );
};

export default Dashboard;
