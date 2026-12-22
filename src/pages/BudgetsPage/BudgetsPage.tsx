import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getBudgetSpent,
  getDayWise,
  listBudgets,
  listCategories,
} from '../../api/budgetApi';
import { ApiError } from '../../api/client';
import { asNumber, toUiBudgets } from '../../api/mapBudget';
import type {
  ApiBudget,
  ApiCategory,
  BudgetSpent,
  DayWiseSummary,
} from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { BudgetCalendar } from '../../components/landingPage/budget/BudgetCalendar/BudgetCalendar';
import { toCalendarBudgets } from '../../components/landingPage/budget/BudgetCalendar/toBandSegments';
import { BudgetSummaryCard } from '../../components/landingPage/budget/BudgetSummaryCard/BudgetSummaryCard';
import { BudgetTabs } from '../../components/landingPage/budget/BudgetTabs/BudgetTabs';
import { TransactionList } from '../../components/landingPage/budget/TransactionList/TransactionList';
import { budgetsPageContent } from '../../components/landingPage/data/budgetsPage';
import { Icon } from '../../components/landingPage/icons/Icon';
import { Container } from '../../components/landingPage/layout/Container/Container';
import { PageHeader } from '../../components/landingPage/layout/PageHeader/PageHeader';
import { Button } from '../../components/landingPage/ui/Button/Button';
import { Card } from '../../components/landingPage/ui/Card/Card';
import { Logo } from '../../components/landingPage/ui/Logo/Logo';
import { useBudgetSelection } from '../../hooks/useBudgetSelection';
import { LOGIN_HASH } from '../../hooks/useHashRoute';
import {
  formatCurrency,
  formatSignedCurrency,
  getCategoryShare,
} from '../../utils/budgetMath';
import { formatApiDate, monthName, todayInputDate } from '../../utils/dates';
import styles from './BudgetsPage.module.css';
import { TrackerForms } from './TrackerForms';

/** The signed-in budget tracker: real budgets, categories, transactions and the day summary. */
export function BudgetsPage() {
  const { isAuthenticated, isReady, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.hash = LOGIN_HASH;
  };

  return (
    <div className={clsx('theme-glass', styles.page)}>
      <Container className={styles.topBar}>
        <div className={styles.topRow}>
          <Logo />
          {isAuthenticated && (
            <Button variant="outline" size="compact" onClick={handleLogout}>
              Log out
            </Button>
          )}
        </div>
      </Container>

      <Container className={styles.content}>
        {!isReady && (
          <p className={styles.statusLine}>Checking your session…</p>
        )}
        {isReady && !isAuthenticated && <SignedOutGate />}
        {isReady && isAuthenticated && (
          <AccountBudgets displayName={user?.userName ?? 'there'} />
        )}
      </Container>
    </div>
  );
}

function SignedOutGate() {
  return (
    <Card className={styles.gate}>
      <h1 className={styles.gateTitle}>Log in to see your budgets</h1>
      <p className={styles.gateCopy}>
        Create an account, then add a budget, a category and a transaction. The
        day summary and the amount spent update from what you save.
      </p>
      <Button href={LOGIN_HASH}>Log in</Button>
    </Card>
  );
}

function AccountBudgets({ displayName }: { displayName: string }) {
  const { logout } = useAuth();
  const logoutRef = useRef(logout);
  logoutRef.current = logout;
  const [apiBudgets, setApiBudgets] = useState<ApiBudget[]>([]);
  const [apiCategories, setApiCategories] = useState<ApiCategory[]>([]);
  const [spent, setSpent] = useState<BudgetSpent | null>(null);
  const [daySummary, setDaySummary] = useState<DayWiseSummary | null>(null);
  const [day, setDay] = useState(todayInputDate);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [spentError, setSpentError] = useState('');
  const [dayError, setDayError] = useState('');
  console.log(apiBudgets, apiCategories);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([listBudgets(), listCategories()])
      .then(([nextBudgets, nextCategories]) => {
        if (cancelled) return;
        setApiBudgets(nextBudgets);
        setApiCategories(nextCategories);
        setLoadError('');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          logoutRef.current();
          window.location.hash = LOGIN_HASH;
          return;
        }
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Could not load your budgets.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [revision]);

  const uiBudgets = useMemo(
    () => toUiBudgets(apiBudgets, apiCategories),
    [apiBudgets, apiCategories],
  );
  const {
    budget,
    category,
    budgetIndex,
    categoryIndex,
    selectBudget,
    selectCategory,
  } = useBudgetSelection(uiBudgets);
  const selectedApi = apiBudgets[budgetIndex];
  const selectedBudgetId = selectedApi?.id;

  useEffect(() => {
    if (selectedBudgetId == null) {
      setSpent(null);
      setSpentError('');
      return;
    }
    let cancelled = false;
    getBudgetSpent(selectedBudgetId)
      .then((value) => {
        if (cancelled) return;
        setSpent(value);
        setSpentError('');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setSpent(null);
        setSpentError(
          error instanceof Error
            ? error.message
            : 'Could not load the amount spent.',
        );
      });
    return () => {
      cancelled = true;
    };
  }, [selectedBudgetId, revision]);

  useEffect(() => {
    let cancelled = false;
    getDayWise(day)
      .then((value) => {
        if (cancelled) return;
        setDaySummary(value);
        setDayError('');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setDaySummary(null);
        setDayError(
          error instanceof Error ? error.message : 'Could not load this day.',
        );
      });
    return () => {
      cancelled = true;
    };
  }, [day, revision]);

  const calendarYear =
    selectedApi != null && Number.isInteger(selectedApi.year)
      ? selectedApi.year
      : new Date().getFullYear();
  const calendarBudgets = useMemo(
    () => toCalendarBudgets(apiBudgets, calendarYear),
    [apiBudgets, calendarYear],
  );

  const attachedIds = new Set(
    (selectedApi?.categories ?? []).map((item) => item.id),
  );
  const unattached = apiCategories.filter((item) => !attachedIds.has(item.id));

  return (
    <>
      <BudgetCalendar year={calendarYear} budgets={calendarBudgets} />
      <PageHeader
        icon={<Icon name="chart" size={26} />}
        eyebrow={budgetsPageContent.eyebrow}
        title={budgetsPageContent.title}
        description={budgetsPageContent.description}
        chips={[
          `Signed in as ${displayName}`,
          loading
            ? 'Loading…'
            : budgetsPageContent.budgetCountLabel(uiBudgets.length),
          budgetsPageContent.hint,
        ]}
      />

      {loadError && (
        <p className={styles.banner} role="alert">
          {loadError}
        </p>
      )}

      <TrackerForms
        selectedBudgetId={selectedApi?.id ?? null}
        selectedBudgetName={selectedApi?.budgetName ?? null}
        categories={apiCategories.map((item) => ({
          id: item.id,
          name: item.name?.trim() || 'Category',
        }))}
        onSaved={(focusDate) => {
          if (focusDate) setDay(focusDate);
          setRevision((value) => value + 1);
        }}
      />

      <div className={styles.summaryRow}>
        <Card>
          <p className={styles.summaryEyebrow}>Budget total</p>
          {selectedApi ? (
            <>
              <h2 className={styles.summaryTitle}>
                {selectedApi.budgetName?.trim() || 'Budget'}
              </h2>
              <p className={styles.summaryMeta}>
                {monthName(selectedApi.month)} {selectedApi.year} · limit{' '}
                {formatCurrency(asNumber(selectedApi.amount))}
              </p>
              {spentError ? (
                <p className={styles.banner} role="alert">
                  {spentError}
                </p>
              ) : (
                <dl className={styles.stats}>
                  <div>
                    <dt>Spent</dt>
                    <dd>
                      {spent ? formatCurrency(asNumber(spent.spent)) : '…'}
                    </dd>
                  </div>
                  <div>
                    <dt>Left</dt>
                    <dd>
                      {spent
                        ? formatSignedCurrency(asNumber(spent.remaining))
                        : '…'}
                    </dd>
                  </div>
                </dl>
              )}
            </>
          ) : (
            <p className={styles.summaryMeta}>
              {loading
                ? 'Loading your budgets…'
                : 'Save a budget to see how much is left.'}
            </p>
          )}
          {unattached.length > 0 && (
            <p className={styles.summaryMeta}>
              Not on this budget yet:{' '}
              {unattached
                .map((item) => item.name?.trim() || 'Category')
                .join(', ')}
              . Transactions on them still show in the day summary, and spending
              still counts toward the monthly total.
            </p>
          )}
        </Card>

        <Card>
          <div className={styles.dayHeader}>
            <div>
              <p className={styles.summaryEyebrow}>Day summary</p>
              <h2 className={styles.summaryTitle}>
                {formatApiDate(day) || 'Today'}
              </h2>
            </div>
            <label className={styles.dayLabel}>
              Date
              <input
                className={styles.dayInput}
                type="date"
                value={day}
                onChange={(event) => setDay(event.target.value)}
              />
            </label>
          </div>
          {dayError ? (
            <p className={styles.banner} role="alert">
              {dayError}
            </p>
          ) : daySummary ? (
            <>
              <dl className={styles.stats}>
                <div>
                  <dt>Income</dt>
                  <dd>{formatCurrency(asNumber(daySummary.totalIncome))}</dd>
                </div>
                <div>
                  <dt>Spent</dt>
                  <dd>{formatCurrency(asNumber(daySummary.totalExpense))}</dd>
                </div>
                <div>
                  <dt>Net</dt>
                  <dd>{formatSignedCurrency(asNumber(daySummary.net))}</dd>
                </div>
              </dl>
              <ul className={styles.dayList}>
                {(daySummary.transactions ?? []).map((transaction) => (
                  <li key={transaction.id}>
                    <span>
                      {transaction.description?.trim() || 'Transaction'}
                    </span>
                    <span>
                      {transaction.type === 'INCOME' ? '+' : '-'}
                      {formatCurrency(asNumber(transaction.amount))}
                    </span>
                  </li>
                ))}
              </ul>
              {(daySummary.transactions ?? []).length === 0 && (
                <p className={styles.summaryMeta}>
                  Nothing recorded on this day.
                </p>
              )}
            </>
          ) : (
            <p className={styles.summaryMeta}>Loading this day…</p>
          )}
        </Card>
      </div>

      {uiBudgets.length > 0 && budget ? (
        <>
          <div className={styles.tabsBar}>
            <BudgetTabs
              budgetNames={uiBudgets.map((item) => item.name)}
              selectedIndex={budgetIndex}
              onSelect={selectBudget}
            />
          </div>
          <div className={styles.panels}>
            <BudgetSummaryCard
              budget={budget}
              selectedCategoryIndex={categoryIndex}
              onSelectCategory={selectCategory}
            />
            {category ? (
              <TransactionList
                categoryName={category.name}
                transactions={category.transactions}
                // sharePercent={getCategoryShare(category, budget)}
                sharePercent={getCategoryShare(category)}
                footnote="Saved on this category."
              />
            ) : (
              <Card className={styles.emptyPanel}>
                <h3 className={styles.summaryTitle}>
                  No categories on this budget yet
                </h3>
                <p className={styles.summaryMeta}>
                  Add one above to see its limit and transactions here.
                </p>
              </Card>
            )}
          </div>
        </>
      ) : (
        !loading && (
          <Card className={styles.emptyPanel}>
            <h3 className={styles.summaryTitle}>No budgets yet</h3>
            <p className={styles.summaryMeta}>
              Save this month’s budget, then add a category and a transaction.
            </p>
          </Card>
        )
      )}
    </>
  );
}
