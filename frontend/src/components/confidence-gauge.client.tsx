"use client";

type ConfidenceGaugeProps = {
  value: number; // 0 to 1
  size?: number;
  label?: string;
};

export default function ConfidenceGauge({
  value,
  size = 56,
  label,
}: ConfidenceGaugeProps) {
  const strokeWidth = 4;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, value));
  const offset = circumference * (1 - pct);
  const color =
    pct >= 0.8
      ? "var(--secondary)"
      : pct >= 0.5
        ? "var(--tertiary)"
        : "var(--error)";

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--outline-variant)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.9s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="font-bold font-mono-data text-(--on-surface) text-xs">
          {Math.round(pct * 100)}%
        </span>
        {label && (
          <span className="mt-0.5 text-(--on-surface-variant) text-[8px] uppercase">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
