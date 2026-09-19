import React from 'react';
import { useApp } from '../../context/AppContext';
import { PieChart, Building2 } from 'lucide-react';

export const BudgetsView: React.FC = () => {
  const { budgets, projects } = useApp();

  const totalAllocated = budgets.reduce(
    (sum, b) => sum + b.allocated,
    0
  );

  const totalSpent = budgets.reduce(
    (sum, b) => sum + b.spent,
    0
  );

  const totalRemaining = Math.max(
    0,
    totalAllocated - totalSpent
  );

  const totalUtilization =
    totalAllocated > 0
      ? Math.round((totalSpent / totalAllocated) * 100)
      : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
          <PieChart className="w-6 h-6 text-blue-500" />
          <span>Departmental Budgets</span>
        </h1>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Monitor department capital allocations, expenditure limits,
          and active project counts.
        </p>
      </div>

      {/* Top Banner KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Allocated */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
          <span className="text-xs text-zinc-500">
            Total Allocated Budget
          </span>

          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            ₹{totalAllocated.toLocaleString('en-IN')}
          </div>

          <span className="text-[10px] text-zinc-400 mt-1 block">
            Annual allocation
          </span>
        </div>

        {/* Total Spent */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
          <span className="text-xs text-zinc-500">
            Total Spent
          </span>

          <div className="text-2xl font-bold text-blue-500 mt-1">
            ₹{totalSpent.toLocaleString('en-IN')}
          </div>

          <span className="text-[10px] text-blue-400 font-semibold mt-1 block">
            {totalUtilization}% budget utilization
          </span>
        </div>

        {/* Remaining Buffer */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
          <span className="text-xs text-zinc-500">
            Remaining Buffer
          </span>

          <div className="text-2xl font-bold text-emerald-500 mt-1">
            ₹{totalRemaining.toLocaleString('en-IN')}
          </div>

          <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">
            Available for deployment
          </span>
        </div>
      </div>

      {/* Budget Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {budgets.map(b => {
          const utilPercent =
            b.allocated > 0
              ? Math.round((b.spent / b.allocated) * 100)
              : 0;

          const deptProjects = projects.filter(
            p => p.department === b.department
          );

          return (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4"
            >
              {/* Department Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {b.department}
                    </h3>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {deptProjects.length} Active Projects
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                    utilPercent > 85
                      ? 'bg-rose-500/10 text-rose-500'
                      : utilPercent > 65
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-emerald-500/10 text-emerald-500'
                  }`}
                >
                  {utilPercent}% Used
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-zinc-500">
                  <span>Spend Progress</span>

                  <span className="text-zinc-900 dark:text-zinc-100 font-bold">
                    ₹{b.spent.toLocaleString('en-IN')} / ₹
                    {b.allocated.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      utilPercent > 85
                        ? 'bg-rose-500'
                        : utilPercent > 65
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        utilPercent
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Projects List */}
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-[11px] font-semibold text-zinc-400 block mb-2">
                  Projects in this budget:
                </span>

                <div className="space-y-1.5">
                  {deptProjects.length === 0 ? (
                    <span className="text-[11px] text-zinc-400 italic">
                      No active projects linked.
                    </span>
                  ) : (
                    deptProjects.map(p => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-zinc-800 dark:text-zinc-200 font-medium">
                          {p.name}
                        </span>

                        <span className="font-mono text-zinc-500">
                          ₹{p.spent.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};