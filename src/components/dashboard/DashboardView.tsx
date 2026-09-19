import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { chartDataProgress, chartDataExpenseTrend } from '../../data/mockData';
import {
  FolderKanban,
  CheckSquare,
  Receipt,
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Line,
  ComposedChart,
} from 'recharts';

export const DashboardView: React.FC = () => {
  const { projects, tasks, expenses, activities, setSelectedProjectId, setCurrentTab } = useApp();
  const [timeRange, setTimeRange] = useState('Last 30 days');

  // Compute live dynamic stats
  const totalProjectsCount = projects.length > 0 ? projects.length : 48;
  const activeTasksCount = tasks.filter(t => t.status !== 'Done').length;
  const totalExpensesSum = expenses
    .filter(e => e.status === 'Approved')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Metric,Value\n"
      + `Total Projects,${totalProjectsCount}\n`
      + `Active Tasks,${activeTasksCount}\n`
      + `Monthly Expenses,₹84210\n`
      + `Budget Utilization,72.4%\n`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ProjectFlow_Summary_${timeRange.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Welcome Back!
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Everything you need to manage your workspace is right here.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Time range selector */}
          <div className="relative">
            <select
              id="select-dashboard-timerange"
              value={timeRange}
              onChange={e => setTimeRange(e.target.value)}
              className="appearance-none pl-9 pr-8 py-2 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="Last 30 days">Last 30 days</option>
              <option value="Last 90 days">Last 90 days</option>
              <option value="Q3 2026">Q3 2026</option>
              <option value="Year to date">Year to date</option>
            </select>
            <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>

          <button
            id="btn-dashboard-export"
            onClick={handleExport}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Card 1: Total Projects */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Total Projects
            </span>
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-300">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              48
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" /> +6
              </span>

              <span className="text-zinc-400 dark:text-zinc-500">
                vs. last quarter
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Active Tasks */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Active Tasks
            </span>

            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-300">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              312
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" /> +24
              </span>

              <span className="text-zinc-400 dark:text-zinc-500">
                across all teams
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Monthly Expenses */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Monthly Expenses
            </span>

            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-300">
              <Receipt className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              ₹84,210
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <TrendingDown className="w-3 h-3" /> -3.2%
              </span>

              <span className="text-zinc-400 dark:text-zinc-500">
                vs. last month
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Budget Utilization */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Budget Utilization
            </span>

            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-300">
              <Wallet className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              72.4%
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" /> +4.1%
              </span>

              <span className="text-zinc-400 dark:text-zinc-500">
                of annual budget
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Project Progress Chart */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Project Progress
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Completed vs. planned milestones
              </p>
            </div>

            <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-emerald-500/10 text-emerald-500">
              +18% this quarter
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartDataProgress}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorCompleted"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3b82f6"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor="#3b82f6"
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="month"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCompleted)"
                  name="Completed %"
                />

                <Area
                  type="monotone"
                  dataKey="planned"
                  stroke="#06b6d4"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  fill="transparent"
                  name="Planned Target"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Trend Chart */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Expense Trend
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Monthly spend against allocated budget
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartDataExpenseTrend}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <XAxis
                  dataKey="month"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="#71717a"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => `₹${Number(v) / 1000}k`}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                  formatter={(value) =>
                    `₹${Number(value ?? 0).toLocaleString('en-IN')}`
                  }
                />

                <Bar
                  dataKey="expenses"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  name="Expenses"
                />

                <Line
                  type="monotone"
                  dataKey="budget"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  name="Budget Limit"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-1 bg-amber-500 rounded-full" />
              <span className="text-zinc-500 dark:text-zinc-400">
                Budget
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-blue-500 rounded-sm" />
              <span className="text-zinc-500 dark:text-zinc-400">
                Expenses
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activity & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Recent Activity */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Recent Activity
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Latest updates across your workspace
              </p>
            </div>

            <button
              onClick={() => setCurrentTab('reports')}
              className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {activities.slice(0, 5).map(act => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-zinc-50/80 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/50 flex items-start gap-3 hover:border-zinc-200 dark:hover:border-zinc-700/80 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {act.user.initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {act.user.name}
                    </span>{' '}
                    {act.details}
                  </p>

                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 block">
                    {act.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines Widget */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Upcoming Deadlines
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Tasks due across active projects
              </p>
            </div>

            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-500">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-3">
            {tasks
              .filter(t => t.status !== 'Done')
              .slice(0, 3)
              .map(task => (
                <div
                  key={task.id}
                  onClick={() => setCurrentTab('tasks')}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 bg-white dark:bg-zinc-900/40 cursor-pointer transition-all space-y-2.5 group"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-500 transition-colors truncate max-w-[200px]">
                      {task.title}
                    </h3>

                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        task.priority === 'High'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : task.priority === 'Medium'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-zinc-500/10 text-zinc-500'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {task.projectName}
                  </p>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>Progress</span>
                      <span>{task.progress}%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-zinc-700 text-white font-semibold text-[9px] flex items-center justify-center">
                        {task.assignee.initials}
                      </div>

                      <span className="text-zinc-600 dark:text-zinc-400">
                        {task.assignee.name}
                      </span>
                    </div>

                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {task.dueDate}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};