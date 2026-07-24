import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertCircle, X, CheckCircle2, ShieldAlert } from 'lucide-react';

export const IssuesModal: React.FC = () => {
  const { isIssuesOpen, setIsIssuesOpen, issues, resolveIssue, setSelectedProjectId } = useApp();

  if (!isIssuesOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-6 bg-rose-950/40 border-b border-rose-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Workspace Issues & Alerts
              </h2>
              <p className="text-xs text-rose-400">
                {issues.length} active risks requiring immediate attention
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsIssuesOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Issues */}
        <div className="p-6 overflow-y-auto space-y-3 text-xs flex-1">
          {issues.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h3 className="font-bold text-zinc-900 dark:text-zinc-100">All Workspace Issues Resolved!</h3>
              <p className="text-zinc-400 text-[11px] mt-1">Your projects and budgets are currently operating normally.</p>
            </div>
          ) : (
            issues.map(iss => (
              <div
                key={iss.id}
                className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/50 space-y-2 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        iss.severity === 'high'
                          ? 'bg-rose-500/10 text-rose-500'
                          : iss.severity === 'medium'
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-blue-500/10 text-blue-500'
                      }`}
                    >
                      {iss.severity.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">• {iss.category}</span>
                  </div>

                  <button
                    onClick={() => resolveIssue(iss.id)}
                    className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Mark Resolved
                  </button>
                </div>

                <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">{iss.title}</h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">{iss.description}</p>

                {iss.projectId && (
                  <button
                    onClick={() => {
                      setSelectedProjectId(iss.projectId!);
                      setIsIssuesOpen(false);
                    }}
                    className="text-[11px] font-semibold text-blue-500 hover:underline pt-1 inline-block"
                  >
                    Inspect Project →
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
