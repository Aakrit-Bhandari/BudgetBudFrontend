import { useEffect, useId, useMemo, useState } from 'react';
import { monthName } from '../../../../utils/dates';
import type { StyleWithCssVars } from '../../../../utils/cssVars';
import styles from './BudgetCalendar.module.css';
import { toBandSegments } from './toBandSegments';
import type { BandSegment, BudgetCalendarProps } from './types';

const MONTH_LABELS = Array.from({ length: 12 }, (_, index) =>
  monthName(index + 1).slice(0, 3),
);

function bandStyle(segment: BandSegment): StyleWithCssVars {
  const start = segment.roundStart ? '20px' : '0';
  const end = segment.roundEnd ? '20px' : '0';
  return {
    '--band-color': segment.color,
    top: segment.top,
    left: segment.left,
    width: segment.width,
    borderRadius: `${start} ${end} ${end} ${start}`,
  };
}

/** Year calendar. A tab on the right edge slides it over the page. */
export function BudgetCalendar({ year, budgets }: BudgetCalendarProps) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelId = useId();
  const titleId = useId();
  const rows = useMemo(() => toBandSegments(budgets), [budgets]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (
      selectedId != null &&
      !budgets.some((budget) => budget.id === selectedId)
    ) {
      setSelectedId(null);
    }
  }, [budgets, selectedId]);

  const toggleBudget = (id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  };

  return (
    <div className={styles.anchor}>
      <div className={styles.slider} data-open={open ? 'true' : 'false'}>
        <button
          type="button"
          className={styles.tab}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
        >
          Budgets
        </button>

        <article
          id={panelId}
          className={styles.card}
          role="dialog"
          aria-labelledby={titleId}
          aria-hidden={!open}
          inert={!open}
        >
          <header className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              Budgets
            </h2>
            <p className={styles.year}>{year}</p>
          </header>

          <div className={styles.body}>
            <div
              className={styles.grid}
              data-has-selection={selectedId != null ? 'true' : 'false'}
            >
              {rows.map((segments, rowIndex) =>
                segments.map((segment) => (
                  <span
                    key={`${segment.budgetId}-${rowIndex}`}
                    className={styles.band}
                    data-budget-id={segment.budgetId}
                    data-selected={
                      segment.budgetId === selectedId ? 'true' : 'false'
                    }
                    style={bandStyle(segment)}
                  />
                )),
              )}
              {MONTH_LABELS.map((label) => (
                <span key={label} className={styles.month}>
                  <span className={styles.monthCircle}>{label}</span>
                </span>
              ))}
            </div>

            {budgets.length === 0 ? (
              <p className={styles.empty}>No budgets in {year}.</p>
            ) : (
              <ul className={styles.list} aria-label="Highlight a budget">
                {budgets.map((budget) => {
                  const pressed = budget.id === selectedId;
                  const buttonStyle: StyleWithCssVars = {
                    '--budget-color': budget.color,
                  };
                  return (
                    <li key={budget.id}>
                      <button
                        type="button"
                        className={styles.budgetButton}
                        aria-pressed={pressed}
                        style={buttonStyle}
                        onClick={() => toggleBudget(budget.id)}
                      >
                        <span className={styles.swatch} aria-hidden="true" />
                        <span className={styles.budgetName}>{budget.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
