import React from 'react';
import { useApp } from '../../context/AppContext';
import { NavigationTab } from '../../types';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns,
  Receipt,
  CheckCircle2,
  PieChart,
  Users,
  ShieldCheck,
  BarChart3,
  Bell,
  Settings,
  AlertCircle,
  Layers,
  ChevronsUpDown,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const {
    currentTab,
    setCurrentTab,
    isSidebarOpen,
    tasks,
    expenses,
    notifications,
    issues,
    setIsIssuesOpen,
    user,
  } = useApp();

  const pendingApprovalsCount = expenses.filter(
    e => e.status === 'Pending'
  ).length;

  const unreadNotifsCount = notifications.filter(
    n => !n.read
  ).length;

  const activeTasksCount = tasks.filter(
    t => t.status !== 'Done'
  ).length;

  const workspaceNav = [
    {
      id: 'dashboard' as NavigationTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'projects' as NavigationTab,
      label: 'Projects',
      icon: FolderKanban,
    },
    {
      id: 'tasks' as NavigationTab,
      label: 'Tasks',
      icon: CheckSquare,
      badge: activeTasksCount,
    },
    {
      id: 'kanban' as NavigationTab,
      label: 'Kanban Board',
      icon: Columns,
    },
  ];

  const financeNav = [
    {
      id: 'expenses' as NavigationTab,
      label: 'Expenses',
      icon: Receipt,
    },
    {
      id: 'expense-approvals' as NavigationTab,
      label: 'Expense Approvals',
      icon: CheckCircle2,
      badge: pendingApprovalsCount,
    },
    {
      id: 'budgets' as NavigationTab,
      label: 'Budgets',
      icon: PieChart,
    },
  ];

  const orgNav = [
    {
      id: 'team' as NavigationTab,
      label: 'Team Members',
      icon: Users,
    },
    {
      id: 'roles' as NavigationTab,
      label: 'Roles & Permissions',
      icon: ShieldCheck,
    },
    {
      id: 'reports' as NavigationTab,
      label: 'Reports',
      icon: BarChart3,
    },
    {
      id: 'notifications' as NavigationTab,
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifsCount,
    },
    {
      id: 'settings' as NavigationTab,
      label: 'Settings',
      icon: Settings,
    },
  ];

  if (!isSidebarOpen) {
    return null;
  }

  return (
    <aside className="w-64 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0F17] flex flex-col h-screen sticky top-0 transition-colors duration-200 z-20 select-none">

      {/* Workspace Header */}
      <div className="p-5 border-b border-zinc-100 dark:border-zinc-800/60">
        <div className="flex items-center gap-4">

          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Layers className="w-7 h-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              ProjectFlow
            </h1>

            <span className="text-sm font-medium text-zinc-400 dark:text-zinc-500">
              Plan • Track • Deliver
            </span>
          </div>

        </div>
      </div>

      {/* Logged-in User */}
      <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/60">
        <div className="flex items-center gap-3">

          <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
            {user.initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
              {user.name}
            </p>

            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              {user.role}
            </p>
          </div>

        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-sm">

        {/* Workspace */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Workspace
          </div>

          <nav className="space-y-0.5">
            {workspaceNav.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-100 dark:bg-zinc-800/80 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-zinc-400'
                      }`}
                    />

                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Finance */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Finance
          </div>

          <nav className="space-y-0.5">
            {financeNav.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-100 dark:bg-zinc-800/80 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-zinc-400'
                      }`}
                    />

                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Organization */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Organization
          </div>

          <nav className="space-y-0.5">
            {orgNav.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-100 dark:bg-zinc-800/80 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-zinc-400'
                      }`}
                    />

                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-zinc-100 dark:border-zinc-800/60 space-y-2">

        {/* LOGOUT */}
        <button
          id="btn-sidebar-logout"
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-medium text-xs transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>

        {/* Issues */}
        <button
          id="btn-issues-trigger"
          type="button"
          onClick={() => setIsIssuesOpen(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-sm transition-transform active:scale-98"
        >
          <AlertCircle className="w-4 h-4" />
          <span>{issues.length} Issues</span>
        </button>

        {/* Workspace footer */}
        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-zinc-500 dark:text-zinc-400">
          <span className="truncate text-[11px]">
            projectflow.io
          </span>

          <ChevronsUpDown className="w-3.5 h-3.5" />
        </div>

      </div>
    </aside>
  );
};