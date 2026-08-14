import React, { useState, useEffect } from 'react';
import { SegmentationResponse } from '../types';
import { ApiService } from '../services/api';
import { Layers, Users, PieChart as PieIcon, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

export const SegmentationView: React.FC = () => {
  const [data, setData] = useState<SegmentationResponse | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const res = await ApiService.getSegmentation();
    setData(res);
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Segmentation Clusters...</div>;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">K-Means Customer Segmentation</h2>
          <p className="text-xs text-slate-400">Unsupervised clustering & Principal Component Analysis (PCA) mapping subscriber behavioral cohorts.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/30">
          <Layers className="h-4 w-4" /> 5 Customer Segments Identified
        </div>
      </div>

      {/* Main Grid: Scatter Plot + Segment Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scatter Plot (7 cols) */}
        <div className="lg:col-span-7 glass-card p-6 rounded-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">2D PCA Cluster Distribution Map</h3>
            <p className="text-xs text-slate-400">Dimensionality reduction of Tenure, Monthly Charges, and Total Charges</p>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" dataKey="x" name="PCA Axis 1" stroke="#64748b" fontSize={11} />
                <YAxis type="number" dataKey="y" name="PCA Axis 2" stroke="#64748b" fontSize={11} />
                <ZAxis type="number" range={[40, 40]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const dataPoint = payload[0].payload;
                      return (
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs space-y-1">
                          <strong className="text-white">{dataPoint.customerID}</strong>
                          <div className="text-slate-400">Cluster: <span style={{ color: dataPoint.color }}>{dataPoint.cluster_name}</span></div>
                          <div className="text-slate-400">Tenure: {dataPoint.tenure} mo | ${dataPoint.monthly_charges}/mo</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter data={data.scatter_points}>
                  {data.scatter_points.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={selectedCluster === null || selectedCluster === entry.cluster_id ? 0.9 : 0.2} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Segment Cards List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {data.segments.map((seg) => {
            const isSelected = selectedCluster === seg.cluster_id;

            return (
              <div
                key={seg.cluster_id}
                onClick={() => setSelectedCluster(isSelected ? null : seg.cluster_id)}
                className={`p-4 rounded-2xl glass-card border transition-all cursor-pointer ${
                  isSelected ? 'border-indigo-500 shadow-glow-primary bg-slate-900/90' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: seg.color }} />
                    <h4 className="text-xs font-bold text-white">{seg.name}</h4>
                  </div>
                  <span className="text-xs font-extrabold text-slate-300 font-mono">
                    {seg.percentage}% ({seg.customer_count})
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{seg.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
