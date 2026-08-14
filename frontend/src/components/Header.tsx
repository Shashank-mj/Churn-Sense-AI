import React from 'react';
import {
  BrainCircuit,
  Bot,
  Zap,
  CheckCircle2,
  ChevronDown,
  Building2,
  Cpu
} from 'lucide-react';

interface HeaderProps {
  activeModel: string;
  onModelChange: (model: string) => void;
  selectedIndustry: string;
  onIndustryChange: (ind: string) => void;
  isBackendConnected: boolean;
  onOpenAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModel,
  onModelChange,
  selectedIndustry,
  onIndustryChange,
  isBackendConnected,
  onOpenAssistant
}) => {
  const models = ['LightGBM', 'XGBoost / GradientBoost', 'Random Forest', 'Logistic Regression'];
  const industries = ['Telecom', 'SaaS Platform', 'Banking & Finance', 'Insurance', 'E-Commerce'];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      {/* Brand Header */}
      <div className="flex items-center gap-3.5">
        <div className="h-10 w-10 rounded-xl overflow-hidden shadow-glow-primary bg-slate-900 border border-slate-700">
          <img src="/logo.png" alt="ChurnSense AI Logo" className="h-full w-full object-cover animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold tracking-tight text-white font-sans">
              ChurnSense <span className="gradient-text">AI</span>
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-md">
              Enterprise v1.0
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium hidden sm:block">
            Predict customer churn before it happens using Explainable AI & Machine Learning
          </p>
        </div>
      </div>

      {/* Control Actions & Selectors */}
      <div className="flex items-center gap-3">
        {/* Industry Sector Dropdown */}
        <div className="relative group hidden lg:block">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card border border-slate-700/60 text-xs font-medium text-slate-300">
            <Building2 className="h-3.5 w-3.5 text-indigo-400" />
            <span>Industry: <strong className="text-white">{selectedIndustry}</strong></span>
            <ChevronDown className="h-3 w-3 text-slate-400 group-hover:rotate-180 transition-transform" />
          </div>
          <div className="absolute right-0 top-full mt-1 w-44 glass-panel rounded-lg shadow-xl border border-slate-700/80 hidden group-hover:block z-50 py-1">
            {industries.map((ind) => (
              <button
                key={ind}
                onClick={() => onIndustryChange(ind)}
                className={`w-full text-left px-3 py-1.5 text-xs font-medium transition-colors hover:bg-indigo-600/20 ${
                  selectedIndustry === ind ? 'text-indigo-400 bg-indigo-500/10 font-bold' : 'text-slate-300'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Model Switcher */}
        <div className="relative group">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card border border-slate-700/60 text-xs font-medium text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Model:</span>
            <strong className="text-white">{activeModel}</strong>
            <ChevronDown className="h-3 w-3 text-slate-400 group-hover:rotate-180 transition-transform" />
          </div>
          <div className="absolute right-0 top-full mt-1 w-52 glass-panel rounded-lg shadow-xl border border-slate-700/80 hidden group-hover:block z-50 py-1">
            {models.map((m) => (
              <button
                key={m}
                onClick={() => onModelChange(m)}
                className={`w-full text-left px-3 py-1.5 text-xs font-medium transition-colors hover:bg-emerald-600/20 ${
                  activeModel === m ? 'text-emerald-400 bg-emerald-500/10 font-bold' : 'text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Backend Connectivity Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs">
          <span className={`h-2 w-2 rounded-full ${isBackendConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-slate-400 text-[11px] font-mono hidden md:inline">
            {isBackendConnected ? 'FastAPI Connected' : 'Demo Engine (Active)'}
          </span>
        </div>

        {/* AI Assistant Quick Trigger */}
        <button
          onClick={onOpenAssistant}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-xs shadow-glow-primary transition-all active:scale-95"
        >
          <Bot className="h-4 w-4 text-purple-200" />
          <span className="hidden sm:inline font-semibold">ChurnBot AI</span>
        </button>
      </div>
    </header>
  );
};
