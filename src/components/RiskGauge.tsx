import { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, OctagonAlert } from 'lucide-react';
import type { RiskLevel } from '../types';
import { RISK_META } from '../data/samples';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
}

const RISK_ICONS: Record<RiskLevel, typeof ShieldCheck> = {
  LOW: ShieldCheck,
  MEDIUM: AlertTriangle,
  HIGH: ShieldAlert,
  CRITICAL: OctagonAlert,
};

export function RiskGauge({ score, level }: RiskGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const meta = RISK_META[level];
  const Icon = RISK_ICONS[level];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAnimatedScore(clamped);
      return;
    }
    setAnimatedScore(0);
    const frame = requestAnimationFrame(() => {
      setAnimatedScore(clamped);
    });
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  // Semi-circular / 240-degree arc geometry
  const size = 196;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Use 75% of circle (270 deg) for a crisp dashboard gauge
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;
  const dashOffset = arcLength * (1 - animatedScore / 100);

  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div className="relative h-[184px] w-[196px]">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          role="img"
          aria-label={`Heuristic risk score ${clamped} out of 100, ${meta.label}`}
        >
          {/* Background track arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            transform={`rotate(135 ${size / 2} ${size / 2})`}
          />
          {/* Subtle inner guide ticks at 25 / 50 / 75 thresholds */}
          {[25, 50, 75].map((tick) => {
            const angleDeg = 135 + (tick / 100) * 270;
            const angleRad = (angleDeg * Math.PI) / 180;
            const rInner = radius - 14;
            const rOuter = radius - 9;
            return (
              <line
                key={tick}
                x1={size / 2 + rInner * Math.cos(angleRad)}
                y1={size / 2 + rInner * Math.sin(angleRad)}
                x2={size / 2 + rOuter * Math.cos(angleRad)}
                y2={size / 2 + rOuter * Math.sin(angleRad)}
                stroke="rgba(148, 163, 184, 0.32)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Animated value arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={meta.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(135 ${size / 2} ${size / 2})`}
            style={{
              transition: 'stroke-dashoffset 750ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms ease',
            }}
          />
        </svg>

        {/* Centered numeric readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-3">
          <span
            className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums"
            style={{ color: '#f8fafc' }}
          >
            {clamped}
          </span>
          <span className="mt-0.5 text-xs font-medium text-slate-400 tabular-nums">
            of 100 heuristic
          </span>
        </div>
      </div>

      {/* Explicit classification label (icon + text, never color alone) */}
      <div
        className={`-mt-2 inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold tracking-wide ${meta.borderClass} ${meta.surfaceClass} ${meta.textClass}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
      </div>
      <p className="mt-2 max-w-[200px] text-center text-[11px] leading-relaxed text-slate-400">
        Heuristic estimate, not a probability
      </p>
    </div>
  );
}
