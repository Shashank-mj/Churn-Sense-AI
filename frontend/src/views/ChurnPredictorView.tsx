import React, { useState } from 'react';
import { CustomerProfile, SinglePredictionResponse } from '../types';
import { ApiService } from '../services/api';
import { RiskGauge } from '../components/RiskGauge';
import { ShapWaterfallChart } from '../components/ShapWaterfallChart';
import {
  Upload,
  Sparkles,
  FileSpreadsheet,
  Download,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Search,
  Zap
} from 'lucide-react';

export const ChurnPredictorView: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'single' | 'batch'>('single');
  const [formData, setFormData] = useState<Partial<CustomerProfile>>({
    customerID: "7590-WBKGD",
    gender: "Female",
    SeniorCitizen: 0,
    Partner: "Yes",
    Dependents: "No",
    tenure: 1,
    PhoneService: "No",
    MultipleLines: "No phone service",
    InternetService: "DSL",
    OnlineSecurity: "No",
    OnlineBackup: "Yes",
    DeviceProtection: "No",
    TechSupport: "No",
    StreamingTV: "No",
    StreamingMovies: "No",
    Contract: "Month-to-month",
    PaperlessBilling: "Yes",
    PaymentMethod: "Electronic check",
    MonthlyCharges: 29.85,
    TotalCharges: 29.85
  });

  const [loading, setLoading] = useState(false);
  const [singleResult, setSingleResult] = useState<SinglePredictionResponse | null>(null);

  // Batch CSV State
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchResults, setBatchResults] = useState<any | null>(null);
  const [batchLoading, setBatchLoading] = useState(false);

  const handlePredictSingle = async () => {
    setLoading(true);
    try {
      const res = await ApiService.predictSingle(formData);
      setSingleResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRunSampleBatch = async () => {
    setBatchLoading(true);
    try {
      const records = await ApiService.searchCustomers();
      const highRiskCnt = records.filter((r) => (r.Risk_Score || 0) >= 50).length;
      setBatchResults({
        total_customers: records.length,
        high_risk_count: highRiskCnt,
        churn_rate_pct: 26.5,
        records
      });
    } finally {
      setBatchLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!batchResults || !batchResults.records) return;
    const headers = Object.keys(batchResults.records[0]).join(",");
    const rows = batchResults.records.map((r: any) => Object.values(r).join(",")).join("\n");
    const blob = new Blob([`${headers}\n${rows}`], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ChurnSense_Batch_Predictions.csv";
    a.click();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Mode Switch Header */}
      <div className="flex items-center justify-between glass-card p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Churn Prediction Engine
          </h2>
          <p className="text-xs text-slate-400">
            Evaluate individual customer profiles or upload bulk CSV files for automated batch prediction.
          </p>
        </div>

        <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveMode('single')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'single'
                ? 'bg-indigo-600 text-white shadow-glow-primary'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Single Customer Predictor
          </button>
          <button
            onClick={() => setActiveMode('batch')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'batch'
                ? 'bg-indigo-600 text-white shadow-glow-primary'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Batch CSV File Upload
          </button>
        </div>
      </div>

      {activeMode === 'single' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Form Panel (7 cols) */}
          <div className="lg:col-span-7 glass-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" /> Customer Attributes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Customer ID</label>
                <input
                  type="text"
                  value={formData.customerID}
                  onChange={(e) => setFormData({ ...formData, customerID: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Contract Type</label>
                <select
                  value={formData.Contract}
                  onChange={(e) => setFormData({ ...formData, Contract: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Tenure (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="72"
                  value={formData.tenure}
                  onChange={(e) => setFormData({ ...formData, tenure: parseInt(e.target.value) || 1 })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Monthly Charges ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.MonthlyCharges}
                  onChange={(e) => setFormData({ ...formData, MonthlyCharges: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Internet Service</label>
                <select
                  value={formData.InternetService}
                  onChange={(e) => setFormData({ ...formData, InternetService: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Fiber optic">Fiber optic</option>
                  <option value="DSL">DSL</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Tech Support Addon</label>
                <select
                  value={formData.TechSupport}
                  onChange={(e) => setFormData({ ...formData, TechSupport: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Payment Method</label>
                <select
                  value={formData.PaymentMethod}
                  onChange={(e) => setFormData({ ...formData, PaymentMethod: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Electronic check">Electronic check</option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                  <option value="Credit card (automatic)">Credit card (automatic)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Online Security</label>
                <select
                  value={formData.OnlineSecurity}
                  onChange={(e) => setFormData({ ...formData, OnlineSecurity: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>

            <button
              onClick={handlePredictSingle}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-glow-primary transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" /> Running ML Inference...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 text-amber-300" /> Run AI Churn Risk Assessment
                </>
              )}
            </button>
          </div>

          {/* Results Output Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {singleResult ? (
              <div className="glass-card p-6 rounded-2xl space-y-6 border border-indigo-500/30">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{singleResult.customerID}</h3>
                    <p className="text-xs text-slate-400">Prediction Confidence: <strong>{singleResult.confidence}%</strong></p>
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-extrabold rounded-full uppercase border ${
                      singleResult.churn_prediction === 'Yes'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-glow-danger'
                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-glow-success'
                    }`}
                  >
                    Will Churn: {singleResult.churn_prediction}
                  </span>
                </div>

                <div className="flex justify-center">
                  <RiskGauge score={singleResult.risk_score} size={190} />
                </div>

                {/* XAI Waterfall */}
                <ShapWaterfallChart
                  waterfall={singleResult.explanation.waterfall}
                  narrative={singleResult.explanation.narrative_explanation}
                />
              </div>
            ) : (
              <div className="glass-card p-12 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-white">Ready for Inference</h4>
                <p className="text-xs text-slate-400 max-w-xs">
                  Fill out customer profile details on the left and click "Run AI Churn Risk Assessment".
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Batch CSV Upload Mode */
        <div className="space-y-6">
          <div className="glass-card p-8 rounded-2xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
              <Upload className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Upload Customer CSV File</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Drag and drop your IBM Telco benchmark formatted CSV file here, or click below to evaluate sample batch data.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRunSampleBatch}
                disabled={batchLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-glow-primary transition-all flex items-center gap-2"
              >
                {batchLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                Evaluate Sample Dataset (1,400 Records)
              </button>
            </div>
          </div>

          {/* Batch Results Table */}
          {batchResults && (
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Batch Prediction Results</h3>
                  <p className="text-xs text-slate-400">
                    Evaluated <strong>{batchResults.total_customers} customer accounts</strong> ({batchResults.high_risk_count} High Risk)
                  </p>
                </div>
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 transition-colors"
                >
                  <Download className="h-4 w-4" /> Export Predictions CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                      <th className="py-2.5 px-3">Customer ID</th>
                      <th className="py-2.5 px-3">Contract</th>
                      <th className="py-2.5 px-3">Tenure</th>
                      <th className="py-2.5 px-3">Monthly ($)</th>
                      <th className="py-2.5 px-3">Risk Score</th>
                      <th className="py-2.5 px-3">Risk Level</th>
                      <th className="py-2.5 px-3">Prediction</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                    {batchResults.records.slice(0, 15).map((r: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-white">{r.customerID}</td>
                        <td className="py-2.5 px-3">{r.Contract}</td>
                        <td className="py-2.5 px-3">{r.tenure} mo</td>
                        <td className="py-2.5 px-3">${r.MonthlyCharges}</td>
                        <td className="py-2.5 px-3 font-extrabold">{r.Risk_Score}%</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              r.Risk_Level === 'Critical'
                                ? 'bg-rose-500/20 text-rose-400'
                                : r.Risk_Level === 'High'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                            }`}
                          >
                            {r.Risk_Level}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={r.Churn_Prediction === 'Yes' ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                            {r.Churn_Prediction}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
