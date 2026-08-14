import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  UserCheck,
  Target,
  PieChart,
  LineChart,
  ShieldCheck,
  ChevronRight,
  TrendingDown,
  Layers
} from 'lucide-react';

export type TabType = 'overview' | 'predictor' | 'customer360' | 'retention' | 'segmentation' | 'metrics' | 'admin';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  atRiskCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, atRiskCount }) => {
  const navItems: Array<{ id: TabType; label: string; icon: React.FC<any>; badge?: string; badgeColor?: string }> = [
    { id: 'overview', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'predictor', label: 'Churn Predictor & CSV', icon: Sparkles },
    { id: 'customer360', label: 'Customer 360 & XAI', icon: UserCheck },
    { id: 'retention', label: 'Retention Strategy Hub', icon: Target, badge: `${atRiskCount} At Risk`, badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
    { id: 'segmentation', label: 'Customer Clusters', icon: Layers },
    { id: 'metrics', label: 'ML Analytics Studio', icon: LineChart },
    { id: 'admin', label: 'Admin & Models', icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 flex flex-col justify-between p-4 min-h-[calc(100vh-65px)]">
      <div className="space-y-1.5">
        <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          Platform Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 group ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-glow-primary'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${item.badgeColor}`}>
                  {item.badge}
                </span>
              ) : (
                <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isActive ? 'text-indigo-400 translate-x-0.5' : 'text-slate-600 opacity-0 group-hover:opacity-100'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer Widget */}
      <div className="mt-6 p-3.5 rounded-xl glass-card border border-slate-800/90 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5 text-rose-400">
            <TrendingDown className="h-4 w-4" /> Potential Monthly Loss
          </span>
        </div>
        <div className="text-xl font-extrabold text-white tracking-tight">
          $25,550 <span className="text-xs font-normal text-slate-400">/mo</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">
          380 high-risk customer accounts identified. Trigger retention workflow to preserve ARR.
        </p>
      </div>
    </aside>
  );
};
