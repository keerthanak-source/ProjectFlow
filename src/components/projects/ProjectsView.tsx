import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Project, ProjectStatus } from '../../types';
import {
  FolderKanban,
  Search,
  Plus,
  LayoutGrid,
  List,
  Calendar,
  DollarSign,
  CheckCircle2,
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  UserCheck,
} from 'lucide-react';

interface ProjectsViewProps {
  onEditProject?: (proj: Project) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ onEditProject }) => {
  const {
    projects,
    setIsNewProjectOpen,
    setSelectedProjectId,
    deleteProject,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Filter projects
  const filteredProjects = projects.filter(p => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesDept = departmentFilter === 'All' || p.department === departmentFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesDept && matchesSearch;
  });

  const departments = ['All', 'Engineering', 'Product & Design', 'Operations', 'Finance'];

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'Planning':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'On Hold':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'Completed':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      default:
        return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            <FolderKanban className="w-6 h-6 text-blue-500" />
            <span>Projects</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">
              {projects.length} Total
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Track milestones, budgets, and team allocations across workspace projects.
          </p>
        </div>

        <button
          id="btn-create-project-trigger"
          onClick={() => setIsNewProjectOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-500/20 transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter and Control Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-zinc-100 dark:border-zinc-800/60">
          {['All', 'Active', 'Planning', 'On Hold', 'Completed'].map(tab => {
            const isActive = statusFilter === tab;
            const count =
              tab === 'All'
                ? projects.length
                : projects.filter(p => p.status === tab).length;
            return (
              <button
                key={tab}
                id={`tab-project-status-${tab.toLowerCase().replace(' ', '-')}`}
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/40'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.2 text-[10px] rounded-full font-bold ${
                    isActive ? 'bg-zinc-700 text-zinc-200' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Dept Filter, View Mode Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, code, or description..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={e => setDepartmentFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {departments.map(d => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 p-0.5 rounded-lg bg-zinc-50 dark:bg-zinc-900">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid or Table View Display */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 p-6 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80">
          <FolderKanban className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">No projects found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or status filter, or create a new project to get started.
          </p>
          <button
            onClick={() => setIsNewProjectOpen(true)}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
          >
            Create New Project
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map(proj => {
            const isMenuOpen = activeMenuId === proj.id;
            const spentPercent = proj.budget > 0 ? Math.round((proj.spent / proj.budget) * 100) : 0;

            return (
              <div
                key={proj.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col justify-between group relative"
              >
                {/* Card Header */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                      {proj.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(
                          proj.status
                        )}`}
                      >
                        {proj.status}
                      </span>

                      {/* Dropdown Menu */}
                      <div className="relative">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setActiveMenuId(isMenuOpen ? null : proj.id);
                          }}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl py-1 z-30 text-xs">
                            <button
                              onClick={() => {
                                setSelectedProjectId(proj.id);
                                setActiveMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Details
                            </button>
                            {onEditProject && (
                              <button
                                onClick={() => {
                                  onEditProject(proj);
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                              >
                                <Edit2 className="w-3.5 h-3.5" /> Edit Project
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete "${proj.name}"?`)) {
                                  deleteProject(proj.id);
                                }
                                setActiveMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3
                    onClick={() => setSelectedProjectId(proj.id)}
                    className="text-base font-bold text-zinc-900 dark:text-zinc-100 hover:text-blue-500 dark:hover:text-blue-400 cursor-pointer transition-colors leading-snug"
                  >
                    {proj.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                {/* Progress & Budget Progress */}
                <div className="mt-5 space-y-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-zinc-500 dark:text-zinc-400">Progress</span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-bold">{proj.progress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
                    <div className="text-zinc-500 dark:text-zinc-400">
                      Budget:{' '}
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                        ${proj.spent.toLocaleString()}
                      </span>{' '}
                      / ${proj.budget.toLocaleString()}
                    </div>
                    <span
                      className={`font-semibold ${
                        spentPercent > 90
                          ? 'text-rose-500'
                          : spentPercent > 70
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                      }`}
                    >
                      {spentPercent}% spent
                    </span>
                  </div>
                </div>

                {/* Card Footer: Team avatars & Lead */}
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden">
                      {proj.members.map((m, idx) => (
                        <div
                          key={idx}
                          className="w-6 h-6 rounded-full bg-zinc-800 border-2 border-white dark:border-[#111622] text-white font-semibold text-[9px] flex items-center justify-center"
                          title={`${m.name} (${m.role})`}
                        >
                          {m.initials}
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      {proj.members.length} members
                    </span>
                  </div>

                  <button
                    onClick={() => setSelectedProjectId(proj.id)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View Project →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="p-4">Code / Name</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Lead</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4">Budget Spent</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y border-zinc-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-200">
                {filteredProjects.map(proj => (
                  <tr
                    key={proj.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">{proj.name}</div>
                      <div className="text-[10px] font-mono text-zinc-400">{proj.code} • {proj.department}</div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(
                          proj.status
                        )}`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-[9px] flex items-center justify-center">
                          {proj.lead.initials}
                        </div>
                        <span className="font-medium text-xs">{proj.lead.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="w-28 space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span>{proj.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${proj.progress}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-medium">
                      ${proj.spent.toLocaleString()} / ${proj.budget.toLocaleString()}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedProjectId(proj.id)}
                        className="px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 rounded-lg hover:bg-blue-100"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
