import React from 'react';
import { ShieldCheck, Server, Database, Users, Activity, FileText, CheckCircle2 } from 'lucide-react';

export const AdminView: React.FC = () => {
  const users = [
    { name: "Sarah Jenkins", email: "s.jenkins@enterprise.com", role: "Executive VP", access: "Full Admin", status: "Active" },
    { name: "Alex Mercer", email: "a.mercer@enterprise.com", role: "Customer Success Lead", access: "Manager", status: "Active" },
    { name: "David Zhang", email: "d.zhang@enterprise.com", role: "Data Scientist", access: "ML Engineer", status: "Active" },
  ];

  const auditLogs = [
    { time: "2026-08-06 11:45", action: "Executed 15% Annual Retention Campaign", user: "Alex Mercer", status: "Success" },
    { time: "2026-08-06 10:12", action: "Switched active ML Model to LightGBM v1.4", user: "David Zhang", status: "Success" },
    { time: "2026-08-06 09:30", action: "Evaluated 1,400 record CSV batch prediction dataset", user: "Sarah Jenkins", status: "Success" },
    { time: "2026-08-06 08:00", action: "System Automated Health Check & Pipeline Verification", user: "System Auto", status: "Success" },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">System Admin & Model Control Panel</h2>
          <p className="text-xs text-slate-400">Manage user access permissions, database connections, and model training audit logs.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/30">
          <Server className="h-4 w-4" /> System Operational (FastAPI + ML Engine)
        </div>
      </div>

      {/* System Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Database Records</span>
            <Database className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">1,400 Accounts</div>
          <span className="text-[11px] text-slate-400">IBM Telecom Benchmark Format</span>
        </div>
        <div className="glass-card p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Machine Learning Model</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">LightGBM (v1.4)</div>
          <span className="text-[11px] text-emerald-300">SHAP TreeExplainer Enabled</span>
        </div>
        <div className="glass-card p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Authorized Team Users</span>
            <Users className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">3 Active Users</div>
          <span className="text-[11px] text-purple-300">Role-Based Access Control (RBAC)</span>
        </div>
      </div>

      {/* Grid: User Management & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Users Panel (6 cols) */}
        <div className="lg:col-span-6 glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-400" /> User Access Management
          </h3>

          <div className="divide-y divide-slate-800 text-xs">
            {users.map((u, i) => (
              <div key={i} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">{u.name}</div>
                  <div className="text-[11px] text-slate-400">{u.email}</div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs (6 cols) */}
        <div className="lg:col-span-6 glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="h-4 w-4 text-emerald-400" /> System Activity & Audit Logs
          </h3>

          <div className="divide-y divide-slate-800 text-xs font-mono">
            {auditLogs.map((log, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between">
                <div>
                  <div className="text-slate-300 font-sans font-semibold">{log.action}</div>
                  <div className="text-[10px] text-slate-500">{log.time} • By {log.user}</div>
                </div>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3 w-3" /> {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
