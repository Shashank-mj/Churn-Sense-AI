import React from 'react';
import { WaterfallItem } from '../types';
import { ArrowUpRight, ArrowDownRight, Minus, HelpCircle } from 'lucide-react';

interface ShapWaterfallChartProps {
  waterfall: WaterfallItem[];
  narrative?: string[];
}

export const ShapWaterfallChart: React.FC<ShapWaterfallChartProps> = ({ waterfall, narrative }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            Explainable AI (SHAP Waterfall Attributions)
          </h3>
          <p className="text-xs text-slate-400">
            Deconstruction of features pushing churn probability higher (+) or lower (-)
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="flex items-center gap-1 text-rose-400">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Increases Risk
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Protects Customer
          </span>
        </div>
      </div>

      {/* Narrative AI Summary bullets */}
      {narrative && narrative.length > 0 && (
        <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-xs space-y-1.5">
          <div className="font-semibold text-indigo-300 flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-indigo-400" /> AI Executive Explanation:
          </div>
          <ul className="space-y-1 text-slate-300 list-disc list-inside">
            {narrative.map((item, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>') }} />
            ))}
          </ul>
        </div>
      )}

      {/* Feature Attribution Rows */}
      <div className="space-y-2.5">
        {waterfall.map((item, index) => {
          const isPositive = item.impact_pct > 0;
          const barWidth = Math.min(100, Math.abs(item.impact_pct) * 2.8);

          return (
            <div key={index} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs gap-3">
              <div className="w-1/3 flex items-center gap-2">
                {isPositive ? (
                  <ArrowUpRight className="h-4 w-4 text-rose-400 shrink-0" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-emerald-400 shrink-0" />
                )}
                <div>
                  <div className="font-semibold text-white truncate">{item.feature}</div>
                  <div className="text-[11px] text-slate-400 truncate">Value: {item.feature_value}</div>
                </div>
              </div>

              {/* Progress Bar Attributor */}
              <div className="flex-1 px-2">
                <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden flex items-center">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isPositive ? 'bg-gradient-to-r from-rose-600 to-rose-400' : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                    }`}
                    style={{ width: `${Math.max(8, barWidth)}%` }}
                  />
                </div>
              </div>

              {/* Impact score badge */}
              <div className={`w-20 text-right font-extrabold font-mono text-xs ${isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isPositive ? `+${item.impact_pct}%` : `${item.impact_pct}%`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
