import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './Container.module.css';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Centers content and keeps it to the page's maximum readable width. */
export function Container({ children, className }: ContainerProps) {
  return <div className={clsx(styles.container, className)}>{children}</div>;
}
