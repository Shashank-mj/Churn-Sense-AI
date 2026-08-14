import React from 'react';
import { AnalyticsOverview } from '../types';
import { RiskGauge } from '../components/RiskGauge';
import {
  Users,
  TrendingDown,
  DollarSign,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

interface ExecutiveOverviewProps {
  data: AnalyticsOverview;
  onSelectCustomerRisk: () => void;
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({ data, onSelectCustomerRisk }) => {
  const kpis = [
    {
      title: "Predicted Churn Rate",
      value: `${data.churn_rate_pct}%`,
      change: "-1.8% vs last mo",
      isGood: true,
      icon: TrendingDown,
      iconColor: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/30"
    },
    {
      title: "Monthly Revenue at Risk",
      value: `$${data.at_risk_mrr.toLocaleString()}`,
      change: "380 At-Risk Accounts",
      isGood: false,
      icon: DollarSign,
      iconColor: "text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/30"
    },
    {
      title: "Projected Annual Loss",
      value: `$${data.projected_annual_loss.toLocaleString()}`,
      change: "Before mitigation",
      isGood: false,
      icon: AlertTriangle,
      iconColor: "text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/30"
    },
    {
      title: "Customer Retention Rate",
      value: `${data.retention_rate_pct}%`,
      change: "+2.4% ARR target",
      isGood: true,
      icon: ShieldCheck,
      iconColor: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/30"
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner / Headline */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-card p-6 rounded-2xl border border-indigo-500/20">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Executive Business Intelligence Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time churn statistics, revenue loss projections, and high-risk customer breakdown across <strong className="text-slate-200">{data.total_customers} customer accounts</strong>.
          </p>
        </div>
        <button
          onClick={onSelectCustomerRisk}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-semibold text-xs shadow-glow-danger transition-all"
        >
          View 380 High-Risk Accounts →
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className={`p-4 rounded-2xl glass-card border ${kpi.bg} space-y-2`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{kpi.title}</span>
                <div className="p-2 rounded-lg bg-slate-900/60">
                  <Icon className={`h-4 w-4 ${kpi.iconColor}`} />
                </div>
              </div>
              <div className="text-2xl font-black text-white tracking-tight">{kpi.value}</div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                {kpi.isGood ? (
                  <ArrowDownRight className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5 text-rose-400" />
                )}
                <span>{kpi.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Monthly Churn Trend & Risk Gauge Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Area Chart */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Monthly Churn & Retained Revenue Trend</h3>
              <p className="text-xs text-slate-400">Historical performance after deploying AI retention actions</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-md">
              -5.2% Churn Reduction YTD
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_trend}>
                <defs>
                  <linearGradient id="retainedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="lostGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="retained_revenue" name="Retained Revenue ($)" stroke="#6366f1" fillOpacity={1} fill="url(#retainedGrad)" />
                <Area type="monotone" dataKey="lost_revenue" name="Lost Revenue ($)" stroke="#f43f5e" fillOpacity={1} fill="url(#lostGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Level Distribution Card */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Risk Level Distribution</h3>
            <p className="text-xs text-slate-400">Customer portfolio divided by Risk Score tier</p>
          </div>

          <RiskGauge score={data.churn_rate_pct} size={200} showLabels={false} />

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low (0-25)
              </span>
              <strong className="text-white">{data.risk_level_breakdown.Low}</strong>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Medium (26-50)
              </span>
              <strong className="text-white">{data.risk_level_breakdown.Medium}</strong>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> High (51-75)
              </span>
              <strong className="text-white">{data.risk_level_breakdown.High}</strong>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-700" /> Critical (76-100)
              </span>
              <strong className="text-rose-400">{data.risk_level_breakdown.Critical}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Contract Churn Breakdown & Tenure Cohort Churn */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contract Type Churn Breakdown */}
        <div className="glass-card p-5 rounded-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Churn Rate by Contract Type</h3>
            <p className="text-xs text-slate-400">Month-to-month contracts account for highest churn risk</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.contract_analytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="contract" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="stay_count" name="Retained Subscribers" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="churn_count" name="Churned Subscribers" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tenure Cohorts Analysis */}
        <div className="glass-card p-5 rounded-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Tenure Cohort Churn Likelihood</h3>
            <p className="text-xs text-slate-400">Newer accounts (0-12 months) have 4x higher churn rate</p>
          </div>

          <div className="space-y-3.5 pt-2">
            {Object.entries(data.tenure_cohort_churn).map(([cohort, rate]) => (
              <div key={cohort} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">{cohort} Tenure</span>
                  <span className={rate > 30 ? "text-rose-400 font-extrabold" : "text-emerald-400 font-bold"}>
                    {rate}% Churn Rate
                  </span>
                </div>
                <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      rate > 35 ? 'bg-gradient-to-r from-rose-600 to-rose-400' : 'bg-gradient-to-r from-indigo-600 to-emerald-400'
                    }`}
                    style={{ width: `${rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
