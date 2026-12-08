import type { UsageTone } from '../../../../utils/budgetMath';
import clsx from 'clsx';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  /** 0 to 100. Values above 100 are clamped for display. */
  percent: number;
  tone?: UsageTone;
  size?: 'regular' | 'slim';
  label: string;
}

export function ProgressBar({ percent, tone = 'safe', size = 'regular', label }: ProgressBarProps) {
  const visiblePercent = Math.min(Math.max(percent, 0), 100);

  return (
    <div
      className={clsx(styles.track, size === 'slim' && styles.slim)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={visiblePercent}
    >
      <div className={clsx(styles.fill, styles[tone])} style={{ width: `${visiblePercent}%` }} />
    </div>
  );
}
