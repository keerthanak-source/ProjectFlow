import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './components/dashboard/DashboardView';
import { ProjectsView } from './components/projects/ProjectsView';
import { ProjectDetailModal } from './components/projects/ProjectDetailModal';
import { NewProjectModal } from './components/projects/NewProjectModal';
import { TasksView } from './components/tasks/TasksView';
import { NewTaskModal } from './components/tasks/NewTaskModal';
import { ExpensesView } from './components/expenses/ExpensesView';
import { NewExpenseModal } from './components/expenses/NewExpenseModal';
import { BudgetsView } from './components/budgets/BudgetsView';
import { TeamView } from './components/team/TeamView';
import { RolesView } from './components/team/RolesView';
import { ReportsView } from './components/reports/ReportsView';
import { NotificationsDrawer } from './components/notifications/NotificationsDrawer';
import { SettingsView } from './components/settings/SettingsView';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { IssuesModal } from './components/common/IssuesModal';

const MainContent: React.FC = () => {
  const { currentTab } = useApp();

  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'projects':
        return <ProjectsView />;
      case 'tasks':
        return <TasksView kanbanMode={false} />;
      case 'kanban':
        return <TasksView kanbanMode={true} />;
      case 'expenses':
        return <ExpensesView approvalsOnly={false} />;
      case 'expense-approvals':
        return <ExpensesView approvalsOnly={true} />;
      case 'budgets':
        return <BudgetsView />;
      case 'team':
        return <TeamView />;
      case 'roles':
        return <RolesView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#080B11] text-zinc-900 dark:text-zinc-100 flex transition-colors duration-200 font-sans antialiased">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto">{renderTabContent()}</main>
      </div>

      {/* Global Modals & Overlay Drawers */}
      <ProjectDetailModal />
      <NewProjectModal />
      <NewTaskModal />
      <NewExpenseModal />
      <NotificationsDrawer />
      <GlobalSearchModal />
      <IssuesModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
