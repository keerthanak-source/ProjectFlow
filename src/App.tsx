import React, { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Login } from './components/auth/Login';
import { api } from './services/api';

const DashboardView = lazy(() =>
  import('./components/dashboard/DashboardView').then((module) => ({
    default: module.DashboardView,
  }))
);

const ProjectsView = lazy(() =>
  import('./components/projects/ProjectsView').then((module) => ({
    default: module.ProjectsView,
  }))
);

const TasksView = lazy(() =>
  import('./components/tasks/TasksView').then((module) => ({
    default: module.TasksView,
  }))
);

const ExpensesView = lazy(() =>
  import('./components/expenses/ExpensesView').then((module) => ({
    default: module.ExpensesView,
  }))
);

const BudgetsView = lazy(() =>
  import('./components/budgets/BudgetsView').then((module) => ({
    default: module.BudgetsView,
  }))
);

const TeamView = lazy(() =>
  import('./components/team/TeamView').then((module) => ({
    default: module.TeamView,
  }))
);

const RolesView = lazy(() =>
  import('./components/team/RolesView').then((module) => ({
    default: module.RolesView,
  }))
);

const ReportsView = lazy(() =>
  import('./components/reports/ReportsView').then((module) => ({
    default: module.ReportsView,
  }))
);

const SettingsView = lazy(() =>
  import('./components/settings/SettingsView').then((module) => ({
    default: module.SettingsView,
  }))
);

const ProjectDetailModal = lazy(() =>
  import('./components/projects/ProjectDetailModal').then((module) => ({
    default: module.ProjectDetailModal,
  }))
);

const NewProjectModal = lazy(() =>
  import('./components/projects/NewProjectModal').then((module) => ({
    default: module.NewProjectModal,
  }))
);

const NewTaskModal = lazy(() =>
  import('./components/tasks/NewTaskModal').then((module) => ({
    default: module.NewTaskModal,
  }))
);

const NewExpenseModal = lazy(() =>
  import('./components/expenses/NewExpenseModal').then((module) => ({
    default: module.NewExpenseModal,
  }))
);

const NotificationsDrawer = lazy(() =>
  import('./components/notifications/NotificationsDrawer').then((module) => ({
    default: module.NotificationsDrawer,
  }))
);

const GlobalSearchModal = lazy(() =>
  import('./components/common/GlobalSearchModal').then((module) => ({
    default: module.GlobalSearchModal,
  }))
);

const IssuesModal = lazy(() =>
  import('./components/common/IssuesModal').then((module) => ({
    default: module.IssuesModal,
  }))
);

const LoadingScreen: React.FC = () => {
  return (
    <div className="flex min-h-[200px] w-full items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700 dark:border-zinc-700 dark:border-t-zinc-200" />
        <span>Loading...</span>
      </div>
    </div>
  );
};

const MainContent: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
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
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#080B11] dark:text-zinc-100 flex transition-colors duration-200 font-sans antialiased">
      <Sidebar  onLogout={onLogout} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<LoadingScreen />}>
            {renderTabContent()}
          </Suspense>
        </main>
      </div>

      <Suspense fallback={null}>
        <ProjectDetailModal />
        <NewProjectModal />
        <NewTaskModal />
        <NewExpenseModal />
        <NotificationsDrawer />
        <GlobalSearchModal />
        <IssuesModal />
      </Suspense>
    </div>
  );
};

const AUTH_TOKEN_KEY = 'projectflow_access_token';

export default function App() {
  const [token, setToken] = React.useState<string | null>(() =>
    localStorage.getItem(AUTH_TOKEN_KEY)
  );

  const [checkingSession, setCheckingSession] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const validateSession = async () => {
      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);

      if (!savedToken) {
        if (!cancelled) {
          setToken(null);
          setCheckingSession(false);
        }
        return;
      }

      try {
        const session = await api.getCurrentUser(savedToken);

        if (!session?.success) {
          localStorage.removeItem(AUTH_TOKEN_KEY);

          if (!cancelled) {
            setToken(null);
          }
        } else if (!cancelled) {
          setToken(savedToken);
        }
      } catch (error) {
        console.warn('Session validation failed:', error);

        localStorage.removeItem(AUTH_TOKEN_KEY);

        if (!cancelled) {
          setToken(null);
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    };

    validateSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = (accessToken: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    setToken(accessToken);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.warn('Logout API request failed:', error);
    }

    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken(null);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#080B11] flex items-center justify-center text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-3 text-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700 dark:border-zinc-700 dark:border-t-zinc-200" />
          <span>Checking your session...</span>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <AppProvider key={token}>
      <MainContent onLogout={handleLogout} />
    </AppProvider>
  );
}