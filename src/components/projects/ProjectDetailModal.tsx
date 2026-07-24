import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  X,
  Calendar,
  DollarSign,
  CheckCircle2,
  Users,
  Clock,
  Plus,
  FileText,
  ListTodo,
  Receipt,
  Activity,
  UserCheck,
  TrendingUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

export const ProjectDetailModal: React.FC = () => {
  const {
    selectedProjectId,
    setSelectedProjectId,
    projects,
    tasks,
    expenses,
    activities,
    updateTaskStatus,
    setIsNewTaskOpen,
    setIsNewExpenseOpen,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'expenses' | 'team' | 'activity'>('overview');
  const [aiAnalysis, setAiAnalysis] = useState<{
    healthScore: number;
    status: string;
    riskSummary: string;
    recommendations: string[];
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!selectedProjectId) return null;

  const project = projects.find(p => p.id === selectedProjectId);
  if (!project) return null;

  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const projectExpenses = expenses.filter(e => e.projectId === project.id);
  const projectActivities = activities.filter(a => a.projectId === project.id);

  const totalExpenseSum = projectExpenses
    .filter(e => e.status === 'Approved')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleRunAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await api.analyzeProject(project.id);
      setAiAnalysis(res);
    } catch (err) {
      console.error('Failed AI analysis:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="p-6 bg-zinc-900 text-white border-b border-zinc-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                {project.code}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                {project.status}
              </span>
              <span className="text-xs text-zinc-400">• {project.department}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">{project.name}</h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">{project.description}</p>
          </div>

          <button
            onClick={() => setSelectedProjectId(null)}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center gap-2 overflow-x-auto text-xs font-medium">
          {[
            { id: 'overview', label: 'Overview', icon: FileText },
            { id: 'tasks', label: `Tasks (${projectTasks.length})`, icon: ListTodo },
            { id: 'expenses', label: `Expenses (${projectExpenses.length})`, icon: Receipt },
            { id: 'team', label: `Team (${project.members.length})`, icon: Users },
            { id: 'activity', label: 'Activity Logs', icon: Activity },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3.5 px-3 border-b-2 font-semibold flex items-center gap-2 transition-all ${
                  isActive
                    ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* AI Health & Risk Assessment */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900/20 via-indigo-900/10 to-purple-900/20 border border-blue-500/20 dark:border-blue-500/30">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                      Gemini AI Risk & Health Analysis
                    </h3>
                  </div>
                  <button
                    onClick={handleRunAiAnalysis}
                    disabled={isAnalyzing}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    {isAnalyzing ? 'Analyzing...' : 'Run Health Check'}
                  </button>
                </div>

                {aiAnalysis ? (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl font-black text-blue-400">
                        {aiAnalysis.healthScore}<span className="text-xs font-normal text-zinc-400">/100</span>
                      </div>
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                        aiAnalysis.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {aiAnalysis.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {aiAnalysis.riskSummary}
                    </p>
                    {aiAnalysis.recommendations && aiAnalysis.recommendations.length > 0 && (
                      <div className="pt-2 border-t border-zinc-200/50 dark:border-zinc-800/80">
                        <span className="text-[11px] font-bold text-zinc-400 block mb-1">Key Recommendations:</span>
                        <ul className="space-y-1">
                          {aiAnalysis.recommendations.map((rec, idx) => (
                            <li key={idx} className="text-xs text-zinc-600 dark:text-zinc-400 flex items-start gap-1.5">
                              <span className="text-blue-500 font-bold">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Click "Run Health Check" to generate an automated Gemini AI assessment for budget, task velocity, and risk factors.
                  </p>
                )}
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Completion</span>
                  <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">{project.progress}%</div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 mt-2">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Total Budget</span>
                  <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                    ${project.budget.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 block">Allocated funds</span>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Budget Spent</span>
                  <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                    ${project.spent.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">
                    ${(project.budget - project.spent).toLocaleString()} remaining
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Active Tasks</span>
                  <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                    {projectTasks.filter(t => t.status !== 'Done').length}
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 block">
                    {projectTasks.filter(t => t.status === 'Done').length} completed
                  </span>
                </div>
              </div>

              {/* Timeline & Project Lead info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                    Project Lead & Owner
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                      {project.lead.initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {project.lead.name}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {project.lead.role} • {project.lead.email}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 space-y-3">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                    Project Timeline
                  </h3>
                  <div className="flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-zinc-400" />
                      <span>Start: <strong>{project.startDate}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-zinc-400" />
                      <span>Deadline: <strong>{project.endDate}</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TASKS */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Tasks Breakdown</h3>
                <button
                  onClick={() => setIsNewTaskOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Task
                </button>
              </div>

              {projectTasks.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">No tasks created for this project yet.</div>
              ) : (
                <div className="space-y-2">
                  {projectTasks.map(t => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateTaskStatus(t.id, t.status === 'Done' ? 'To Do' : 'Done')}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            t.status === 'Done'
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-zinc-300 dark:border-zinc-700 text-transparent'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <div>
                          <span
                            className={`font-semibold text-zinc-900 dark:text-zinc-100 ${
                              t.status === 'Done' ? 'line-through text-zinc-400' : ''
                            }`}
                          >
                            {t.title}
                          </span>
                          <div className="text-[11px] text-zinc-400 mt-0.5">
                            Assigned to {t.assignee.name} • Due {t.dueDate}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {t.status}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-500/10 text-rose-500">
                          {t.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: EXPENSES */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Project Expenses</h3>
                <button
                  onClick={() => setIsNewExpenseOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Submit Expense
                </button>
              </div>

              {projectExpenses.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">No expenses recorded for this project yet.</div>
              ) : (
                <div className="space-y-2">
                  {projectExpenses.map(exp => (
                    <div
                      key={exp.id}
                      className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100">{exp.title}</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          Submitted by {exp.submittedBy.name} on {exp.submittedDate}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          ${exp.amount.toLocaleString()}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            exp.status === 'Approved'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : exp.status === 'Rejected'
                              ? 'bg-rose-500/10 text-rose-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {exp.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: TEAM */}
          {activeTab === 'team' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.members.map(m => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-800 text-white font-bold text-xs flex items-center justify-center">
                    {m.initials}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{m.name}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{m.role} • {m.department}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: ACTIVITY */}
          {activeTab === 'activity' && (
            <div className="space-y-3">
              {projectActivities.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">No activity logged for this project yet.</div>
              ) : (
                projectActivities.map(act => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center gap-3"
                  >
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                      {act.user.initials}
                    </div>
                    <div className="flex-1">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{act.user.name}</span>{' '}
                      {act.details}
                    </div>
                    <span className="text-[10px] text-zinc-400">{act.timestamp}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
