import React, { useState } from 'react';
import { Target, DollarSign, Zap, CheckCircle2, TrendingUp, Gift, PhoneCall, ArrowUpRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RetentionHubView: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'contract' | 'upgrade' | 'outreach'>('all');
  const [deployedCampaigns, setDeployedCampaigns] = useState<string[]>([]);

  const campaigns = [
    {
      id: 'c1',
      title: "15% Annual Contract Switch Campaign",
      category: 'contract',
      target: "Month-to-month subscribers with > $65/mo charges",
      affectedCustomers: 280,
      estCost: 11500,
      estRevenueSaved: 145000,
      roi: "12.6x",
      successRate: "82%",
      icon: TrendingUp,
      color: "from-indigo-600 to-indigo-800"
    },
    {
      id: 'c2',
      title: "Complimentary 24/7 VIP Tech Support Upgrade",
      category: 'upgrade',
      target: "Fiber Optic subscribers without active TechSupport",
      affectedCustomers: 195,
      estCost: 4875,
      estRevenueSaved: 88500,
      roi: "18.1x",
      successRate: "89%",
      icon: Zap,
      color: "from-purple-600 to-purple-800"
    },
    {
      id: 'c3',
      title: "Priority Customer Success Executive Outreach Call",
      category: 'outreach',
      target: "Accounts with Risk Score > 75%",
      affectedCustomers: 120,
      estCost: 1800,
      estRevenueSaved: 62000,
      roi: "34.4x",
      successRate: "94%",
      icon: PhoneCall,
      color: "from-rose-600 to-rose-800"
    },
    {
      id: 'c4',
      title: "$15 Credit for Switching to Automated Credit Card Billing",
      category: 'contract',
      target: "Electronic check payment method users",
      affectedCustomers: 240,
      estCost: 3600,
      estRevenueSaved: 42000,
      roi: "11.6x",
      successRate: "74%",
      icon: Gift,
      color: "from-emerald-600 to-emerald-800"
    }
  ];

  const filtered = campaigns.filter(c => selectedFilter === 'all' || c.category === selectedFilter);

  const handleDeployCampaign = (id: string, title: string) => {
    if (!deployedCampaigns.includes(id)) {
      setDeployedCampaigns([...deployedCampaigns, id]);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">AI Retention Recommendation Engine</h2>
          <p className="text-xs text-slate-400">Automated retention playbooks calculated by risk tier, expected ROI, and customer lifetime value.</p>
        </div>

        {/* Filter Pills */}
        <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${selectedFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            All Campaigns
          </button>
          <button
            onClick={() => setSelectedFilter('contract')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${selectedFilter === 'contract' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Contract Lock
          </button>
          <button
            onClick={() => setSelectedFilter('upgrade')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${selectedFilter === 'upgrade' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Upgrades
          </button>
          <button
            onClick={() => setSelectedFilter('outreach')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${selectedFilter === 'outreach' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Executive Call
          </button>
        </div>
      </div>

      {/* Financial ROI Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Total Estimated Campaign Cost</span>
          <div className="text-2xl font-black text-white">$21,775</div>
          <span className="text-[11px] text-slate-500">Includes discounts & operational hours</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Total Revenue Preserved (ARR)</span>
          <div className="text-2xl font-black text-emerald-400">$337,500</div>
          <span className="text-[11px] text-emerald-400 font-medium">835 total accounts targeted</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Net Platform ROI Multiplier</span>
          <div className="text-2xl font-black text-indigo-400">15.5x ROI</div>
          <span className="text-[11px] text-indigo-300">$15.50 saved per $1 spent</span>
        </div>
      </div>

      {/* Campaign Playbook Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((c) => {
          const Icon = c.icon;
          const isDeployed = deployedCampaigns.includes(c.id);

          return (
            <div key={c.id} className="glass-card p-6 rounded-2xl space-y-4 border border-slate-800 hover:border-indigo-500/40 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-11 w-11 rounded-xl bg-gradient-to-tr ${c.color} flex items-center justify-center text-white shadow-glow-primary`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{c.title}</h3>
                    <p className="text-xs text-slate-400">{c.target}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-extrabold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {c.roi} ROI
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-xl bg-slate-900/60 text-xs">
                <div>
                  <div className="text-[11px] text-slate-400">Target Accounts</div>
                  <div className="font-extrabold text-white mt-0.5">{c.affectedCustomers}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Campaign Cost</div>
                  <div className="font-extrabold text-slate-300 mt-0.5">${c.estCost.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Saved Revenue</div>
                  <div className="font-extrabold text-emerald-400 mt-0.5">${c.estRevenueSaved.toLocaleString()}</div>
                </div>
              </div>

              <button
                onClick={() => handleDeployCampaign(c.id, c.title)}
                disabled={isDeployed}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isDeployed
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-glow-primary'
                }`}
              >
                {isDeployed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Campaign Deployed & Active
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 text-amber-300" /> Deploy Retention Campaign Now
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
