import React, { useState, useEffect } from 'react';
import { ModelMetrics } from '../types';
import { ApiService } from '../services/api';
import { Cpu, Award, LineChart as ChartIcon, CheckCircle, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export const ModelMetricsView: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<string>('LightGBM');
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMetrics(selectedModel);
  }, [selectedModel]);

  const fetchMetrics = async (mName: string) => {
    setLoading(true);
    try {
      const res = await ApiService.getModelMetrics(mName);
      setMetrics(res);
    } finally {
      setLoading(false);
    }
  };

  const models = ['LightGBM', 'XGBoost / GradientBoost', 'Random Forest', 'Logistic Regression'];

  if (!metrics) return <div className="p-8 text-center text-slate-400">Loading ML Model Metrics...</div>;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Model Selector */}
      <div className="glass-card p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">Advanced Machine Learning Analytics Studio</h2>
          <p className="text-xs text-slate-400">Evaluate ROC-AUC curves, Precision-Recall trade-offs, Confusion Matrices, and Feature Importance across models.</p>
        </div>

        <div className="flex items-center gap-2">
          {models.map((m) => (
            <button
              key={m}
              onClick={() => setSelectedModel(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedModel === m
                  ? 'bg-emerald-600 text-white shadow-glow-success'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">AUC-ROC Score</span>
          <div className="text-2xl font-black text-emerald-400">{metrics.auc_roc}</div>
          <span className="text-[10px] text-emerald-400 font-bold">Excellent Discrimination</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">Accuracy Score</span>
          <div className="text-2xl font-black text-white">{(metrics.accuracy * 100).toFixed(1)}%</div>
          <span className="text-[10px] text-slate-400">Overall Accuracy</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">Precision</span>
          <div className="text-2xl font-black text-indigo-400">{(metrics.precision * 100).toFixed(1)}%</div>
          <span className="text-[10px] text-indigo-300">Positive Predictive</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">Recall (Sensitivity)</span>
          <div className="text-2xl font-black text-purple-400">{(metrics.recall * 100).toFixed(1)}%</div>
          <span className="text-[10px] text-purple-300">True Positive Capture</span>
        </div>
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">F1 Score</span>
          <div className="text-2xl font-black text-amber-400">{metrics.f1_score}</div>
          <span className="text-[10px] text-amber-300">Harmonic Balance</span>
        </div>
      </div>

      {/* Row 2: ROC Curve & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ROC Curve (7 cols) */}
        <div className="lg:col-span-7 glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Receiver Operating Characteristic (ROC) Curve</h3>
              <p className="text-xs text-slate-400">True Positive Rate vs False Positive Rate curve</p>
            </div>
            <span className="text-xs font-mono font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-md">
              AUC = {metrics.auc_roc}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.roc_curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="fpr" stroke="#64748b" fontSize={11} label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 10 }} />
                <YAxis stroke="#64748b" fontSize={11} label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="tpr" stroke="#10b981" strokeWidth={3} dot={false} name="Model ROC Curve" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confusion Matrix Heatmap (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Confusion Matrix Heatmap</h3>
            <p className="text-xs text-slate-400">Evaluated test dataset predictions breakdown</p>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-center">
            <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/40 space-y-1">
              <span className="text-[10px] text-slate-400 font-sans font-semibold">True Negative (Retained)</span>
              <div className="text-2xl font-black text-emerald-400">{metrics.confusion_matrix.tn}</div>
              <span className="text-[10px] text-emerald-400">Correctly Predicted Retained</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-500/30 space-y-1">
              <span className="text-[10px] text-slate-400 font-sans font-semibold">False Positive (False Alarm)</span>
              <div className="text-2xl font-black text-rose-400">{metrics.confusion_matrix.fp}</div>
              <span className="text-[10px] text-rose-400">Incorrectly Flagged Churn</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 space-y-1">
              <span className="text-[10px] text-slate-400 font-sans font-semibold">False Negative (Missed Churn)</span>
              <div className="text-2xl font-black text-amber-400">{metrics.confusion_matrix.fn}</div>
              <span className="text-[10px] text-amber-400">Missed Churn Risks</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-indigo-500/40 space-y-1">
              <span className="text-[10px] text-slate-400 font-sans font-semibold">True Positive (Caught Churn)</span>
              <div className="text-2xl font-black text-indigo-400">{metrics.confusion_matrix.tp}</div>
              <span className="text-[10px] text-indigo-300">Correctly Caught Churn</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Feature Importance Chart */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white">Global Feature Importance Ranking</h3>
          <p className="text-xs text-slate-400">Relative weight of each variable in predicting customer churn probability</p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.feature_importance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis dataKey="feature" type="category" stroke="#64748b" fontSize={11} width={130} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="importance" fill="#6366f1" radius={[0, 6, 6, 0]} name="Feature Importance" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
