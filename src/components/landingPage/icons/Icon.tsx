import type { ReactNode } from 'react';

export type IconName = 'bell' | 'clock' | 'check' | 'sparkle' | 'chart' | 'construction';

const iconShapes: Record<IconName, ReactNode> = {
  bell: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  sparkle: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 3v4M17 5h4M5 17v4M3 19h4" />
    </>
  ),
  construction: (
    <>
      <path d="M3 8h18v6H3z" />
      <path d="M7 8v6M12 8v6M17 8v6" />
      <path d="M6 14v5M18 14v5" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

/** Small stroke icon set. Uses currentColor by default so CSS can recolor it. */
export function Icon({ name, size = 22, color = 'currentColor' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconShapes[name]}
    </svg>
  );
}
