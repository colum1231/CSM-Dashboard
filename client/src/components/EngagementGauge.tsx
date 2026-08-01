// APC CSM Dashboard — Engagement Gauge
// Design: Warm Operations — circular SVG gauge, animates on mount

import { useEffect, useRef } from "react";

interface Props {
  score: number; // 0–100
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

function getColor(score: number): string {
  if (score >= 70) return "oklch(0.62 0.18 145)";
  if (score >= 25) return "oklch(0.72 0.16 75)";
  return "oklch(0.58 0.22 25)";
}

function getTextColor(score: number): string {
  if (score >= 70) return "text-gauge-green";
  if (score >= 25) return "text-gauge-amber";
  return "text-gauge-red";
}

export function EngagementGauge({ score, size = 56, strokeWidth = 5, showLabel = true }: Props) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const offset = circumference - (clampedScore / 100) * circumference;
  const color = getColor(clampedScore);

  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    el.style.strokeDashoffset = String(circumference);
    const raf = requestAnimationFrame(() => {
      el.style.transition = "stroke-dashoffset 0.6s cubic-bezier(0.23, 1, 0.32, 1)";
      el.style.strokeDashoffset = String(offset);
    });
    return () => cancelAnimationFrame(raf);
  }, [offset, circumference]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(1 0 0 / 8%)"
          strokeWidth={strokeWidth}
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      {showLabel && (
        <span
          className={`absolute font-mono-data font-medium text-xs ${getTextColor(clampedScore)}`}
          style={{ fontSize: size < 48 ? "9px" : "11px" }}
        >
          {clampedScore}%
        </span>
      )}
    </div>
  );
}
