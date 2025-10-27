import type { CSSProperties } from "react";

type DonutChartData = {
  label: string;
  value: number;
  color: string;
};

type DonutChartProps = {
  data: DonutChartData[];
  size?: number;
  strokeWidth?: number;
};

const TWO_PI = 2 * Math.PI;
const DEFAULT_RADIUS = 16;
const DEFAULT_STROKE_WIDTH = 6;

export function DonutChart({
  data,
  size = 160,
  strokeWidth = DEFAULT_STROKE_WIDTH,
}: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center rounded-full border border-dashed border-slate-200 p-8 text-xs text-slate-400 dark:border-slate-600 dark:text-slate-500">
        No spending data
      </div>
    );
  }

  let cumulative = 0;
  const radius = DEFAULT_RADIUS;
  const circumference = TWO_PI * radius;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="Monthly spending distribution"
      className="drop-shadow-sm"
    >
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={strokeWidth}
      />
      {data.map((segment) => {
        const segmentLength = (segment.value / total) * circumference;
        const dashArray = `${segmentLength} ${circumference - segmentLength}`;
        const dashOffset = circumference - cumulative;
        cumulative += segmentLength;

        const segmentStyle: CSSProperties = {
          stroke: segment.color,
          strokeDasharray: dashArray,
          strokeDashoffset: dashOffset,
        };

        return (
          <circle
            key={segment.label}
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            transform="rotate(-90 20 20)"
            style={segmentStyle}
          />
        );
      })}
    </svg>
  );
}
