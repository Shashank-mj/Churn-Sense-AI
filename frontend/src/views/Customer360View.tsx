import React, { useState, useEffect } from 'react';
import { CustomerProfile, SinglePredictionResponse } from '../types';
import { ApiService } from '../services/api';
import { RiskGauge } from '../components/RiskGauge';
import { ShapWaterfallChart } from '../components/ShapWaterfallChart';
import {
  Search,
  User,
  CreditCard,
  Calendar,
  Phone,
  Wifi,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

export const Customer360View: React.FC = () => {
  const [query, setQuery] = useState('7590-WBKGD');
  const [customerList, setCustomerList] = useState<CustomerProfile[]>([]);
  const [selectedDetails, setSelectedDetails] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchList();
    fetchDetails('7590-WBKGD');
  }, []);

  const fetchList = async () => {
    const list = await ApiService.searchCustomers();
    setCustomerList(list);
  };

  const fetchDetails = async (id: string) => {
    setLoading(true);
    setActionSuccess(null);
    try {
      const details = await ApiService.getCustomerDetails(id);
      setSelectedDetails(details);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyRetentionAction = (title: string) => {
    setActionSuccess(`Successfully queued campaign: "${title}". Account manager notified.`);
    setTimeout(() => setActionSuccess(null), 5000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search Header */}
      <div className="glass-card p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">Customer 360 & XAI Inspector</h2>
          <p className="text-xs text-slate-400">Search customer ID to inspect risk drivers, billing logs, and retention triggers.</p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchDetails(query)}
            placeholder="Search Customer ID (e.g. 7590-WBKGD)..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {actionSuccess}
        </div>
      )}

      {selectedDetails && (() => {
        const custId = selectedDetails.customerID || selectedDetails.profile?.customerID || 'CU';
        const profile = selectedDetails.profile || selectedDetails;

        return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Customer Profile & Billing (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="h-12 w-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-extrabold text-lg">
                  {custId.substring(0, 2)}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">{custId}</h3>
                  <span className="text-xs text-slate-400">Tenure: <strong>{profile.tenure} months</strong></span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Contract Type:</span>
                  <strong className="text-white">{profile.Contract}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Monthly Charges:</span>
                  <strong className="text-white">${profile.MonthlyCharges}/mo</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Internet Service:</span>
                  <strong className="text-indigo-400">{profile.InternetService}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Tech Support:</span>
                  <strong className={profile.TechSupport === 'No' ? 'text-rose-400' : 'text-emerald-400'}>
                    {profile.TechSupport}
                  </strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Payment Method:</span>
                  <strong className="text-slate-300">{profile.PaymentMethod}</strong>
                </div>
              </div>
            </div>

            {/* Risk Gauge Card */}
            <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-2">
              <RiskGauge score={selectedDetails.risk_score} size={180} />
              <div className="text-xs text-slate-400">
                Churn Probability: <strong className="text-white">{selectedDetails.churn_probability}%</strong>
              </div>
            </div>
          </div>

          {/* XAI Drivers & Retention Recommendations (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-card p-6 rounded-2xl">
              <ShapWaterfallChart
                waterfall={selectedDetails.explanation.waterfall}
                narrative={selectedDetails.explanation.narrative_explanation}
              />
            </div>

            {/* Retention Actions */}
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" /> AI-Recommended Retention Actions
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedDetails.retention.recommended_actions.map((act: any) => (
                  <div key={act.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded" style={{ backgroundColor: `${act.badge_color}20`, color: act.badge_color }}>
                        {act.category}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        ROI: {act.roi_multiplier}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-white">{act.title}</h4>
                    <p className="text-[11px] text-slate-400 leading-snug">{act.details}</p>

                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 pt-2 border-t border-slate-800">
                      <span>Est. Saved Revenue: <strong className="text-emerald-400">${act.est_saved_revenue}</strong></span>
                      <button
                        onClick={() => handleApplyRetentionAction(act.title)}
                        className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition-colors"
                      >
                        Execute Action
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
};
