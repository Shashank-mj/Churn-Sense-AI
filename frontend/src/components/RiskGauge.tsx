import React from 'react';

interface RiskGaugeProps {
  score: number; // 0 to 100
  size?: number;
  showLabels?: boolean;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score, size = 180, showLabels = true }) => {
  const normalizedScore = Math.min(100, Math.max(0, score));

  // Risk Classification
  let level = 'Low';
  let badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  let gaugeColor = '#10B981';

  if (normalizedScore > 75) {
    level = 'Critical';
    badgeColor = 'bg-rose-600/20 text-rose-400 border-rose-600/40 shadow-glow-danger';
    gaugeColor = '#DC2626';
  } else if (normalizedScore > 50) {
    level = 'High';
    badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    gaugeColor = '#EF4444';
  } else if (normalizedScore > 25) {
    level = 'Medium';
    badgeColor = 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    gaugeColor = '#F59E0B';
  }

  // SVG Gauge Geometry
  const radius = 70;
  const strokeWidth = 14;
  const circumference = Math.PI * radius; // Half circle (180 deg)
  const offset = circumference - (normalizedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size * 0.65 }}>
        <svg
          width={size}
          height={size * 0.85}
          viewBox="0 0 180 110"
          className="transform overflow-visible"
        >
          {/* Outer Track Background Arc */}
          <path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Animated Gradient Progress Arc */}
          <path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            stroke={gaugeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Score Label */}
        <div className="absolute bottom-2 flex flex-col items-center text-center">
          <span className="text-3xl font-extrabold tracking-tight text-white font-sans">
            {normalizedScore}
            <span className="text-sm text-slate-400 font-normal">/100</span>
          </span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
            Risk Score
          </span>
        </div>
      </div>

      {showLabels && (
        <div className="mt-3 flex items-center justify-center">
          <span className={`px-3 py-1 text-xs font-bold rounded-full border tracking-wide uppercase ${badgeColor}`}>
            {level} Risk
          </span>
        </div>
      )}
    </div>
  );
};
