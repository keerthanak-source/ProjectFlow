import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import {
  NavigationTab,
  Project,
  Task,
  Expense,
  BudgetCategory,
  ActivityItem,
  NotificationItem,
  WorkspaceIssue,
  TeamMember,
  TaskStatus,
} from '../types';

import {
  currentUser,
  teamMembers as initialTeam,
  initialProjects,
  initialTasks,
  initialExpenses,
  initialBudgets,
  initialActivities,
  initialNotifications,
  initialIssues,
} from '../data/mockData';

import { api } from '../services/api';

interface AppContextType {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;

  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;

  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;

  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  isNewProjectOpen: boolean;
  setIsNewProjectOpen: (open: boolean) => void;

  isNewTaskOpen: boolean;
  setIsNewTaskOpen: (open: boolean) => void;

  isNewExpenseOpen: boolean;
  setIsNewExpenseOpen: (open: boolean) => void;

  isIssuesOpen: boolean;
  setIsIssuesOpen: (open: boolean) => void;

  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;

  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;

  user: TeamMember;

  /*
   * PERMISSIONS
   */
  canEdit: boolean;
  canManageProjects: boolean;
  canManageTasks: boolean;
  canManageExpenses: boolean;
  canManageTeam: boolean;

  permissionMessage: string | null;
  showPermissionDenied: (action?: string) => void;
  closePermissionMessage: () => void;

  projects: Project[];
  tasks: Task[];
  expenses: Expense[];
  budgets: BudgetCategory[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  issues: WorkspaceIssue[];
  team: TeamMember[];

  logout: () => void;

  addProject: (
    p: Omit<
      Project,
      'id' | 'code' | 'spent' | 'activeTasksCount' | 'completedTasksCount'
    >
  ) => void;

  updateProject: (
    id: string,
    p: Partial<Project>
  ) => void;

  deleteProject: (id: string) => void;

  addTask: (
    t: Omit<Task, 'id' | 'progress' | 'loggedHours'>
  ) => void;

  updateTaskStatus: (
    taskId: string,
    status: TaskStatus
  ) => void;

  deleteTask: (taskId: string) => void;

  addExpense: (
    e: Omit<
      Expense,
      'id' | 'submittedDate' | 'status' | 'submittedBy'
    >
  ) => void;

  approveExpense: (id: string) => void;
  rejectExpense: (id: string) => void;

  addTeamMember: (
    m: Omit<TeamMember, 'id' | 'initials' | 'activeProjects'>
  ) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  resolveIssue: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(
  undefined
);

interface AppProviderProps {
  children: React.ReactNode;
  onLogout?: () => void;
}

export const AppProvider: React.FC<AppProviderProps> = ({
  children,
  onLogout,
}) => {
  const [currentTab, setCurrentTab] =
    useState<NavigationTab>('dashboard');

  const [theme, setTheme] =
    useState<'dark' | 'light'>('dark');

  const [isSidebarOpen, setIsSidebarOpen] =
    useState<boolean>(true);

  const [isSearchOpen, setIsSearchOpen] =
    useState<boolean>(false);

  const [isNewProjectOpen, setIsNewProjectOpen] =
    useState<boolean>(false);

  const [isNewTaskOpen, setIsNewTaskOpen] =
    useState<boolean>(false);

  const [isNewExpenseOpen, setIsNewExpenseOpen] =
    useState<boolean>(false);

  const [isIssuesOpen, setIsIssuesOpen] =
    useState<boolean>(false);

  const [isNotificationsOpen, setIsNotificationsOpen] =
    useState<boolean>(false);

  const [selectedProjectId, setSelectedProjectId] =
    useState<string | null>(null);

  /*
   * =========================================================
   * USER
   * =========================================================
   */

  const [user, setUser] =
    useState<TeamMember>(currentUser);

  /*
   * =========================================================
   * PERMISSION POPUP
   * =========================================================
   */

  const [permissionMessage, setPermissionMessage] =
    useState<string | null>(null);

  /*
   * =========================================================
   * DATABASE USER
   * =========================================================
   */

  useEffect(() => {
    let cancelled = false;

    const loadCurrentUser = async () => {
      try {
        const response =
          await api.getCurrentUser();

        if (cancelled) return;

        const dbUser =
          response?.data ||
          response?.user ||
          response;

        if (!dbUser) return;

        const name =
          dbUser.name ||
          dbUser.fullName ||
          dbUser.full_name ||
          dbUser.username ||
          currentUser.name;

        const email =
          dbUser.email ||
          currentUser.email;

        const initials =
          dbUser.initials ||
          name
            .trim()
            .split(/\s+/)
            .map((part: string) =>
              part.charAt(0)
            )
            .join('')
            .substring(0, 2)
            .toUpperCase();

        const databaseUser: TeamMember = {
          ...currentUser,

          id:
            dbUser.id ||
            dbUser.user_id ||
            currentUser.id,

          name,

          email,

          initials,

          role:
            dbUser.role ||
            currentUser.role,

          department:
            dbUser.department ||
            currentUser.department,

          avatar:
            dbUser.avatar ||
            dbUser.avatar_url ||
            currentUser.avatar,

          activeProjects: Number(
            dbUser.activeProjects ??
              dbUser.active_projects ??
              currentUser.activeProjects
          ),

          status:
            dbUser.status ||
            currentUser.status,
        };

        setUser(databaseUser);
      } catch (error) {
        console.warn(
          'Could not load database user:',
          error
        );
      }
    };

    loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * =========================================================
   * PERMISSION RULES
   * =========================================================
   *
   * Backend currently confirms:
   *
   * Admin
   * Project Lead
   *
   * can manage projects.
   *
   * Other roles can view/analyze.
   */

  const normalizedRole =
    String(user.role || '')
      .trim()
      .toLowerCase();

  const canManageProjects =
    normalizedRole === 'admin' ||
    normalizedRole === 'project lead';

  /*
   * Keep these available for future permission rules.
   *
   * They currently follow the same management permission
   * because the backend should remain the final authority.
   */
  const canManageTasks =
    normalizedRole === 'admin' ||
    normalizedRole === 'project lead';

  const canManageExpenses =
    normalizedRole === 'admin' ||
    normalizedRole === 'project lead';

  const canManageTeam =
    normalizedRole === 'admin' ||
    normalizedRole === 'project lead';

  const canEdit =
    canManageProjects ||
    canManageTasks ||
    canManageExpenses ||
    canManageTeam;

  /*
   * =========================================================
   * PERMISSION POPUP
   * =========================================================
   */

  const showPermissionDenied = (
    action = 'perform this action'
  ) => {
    setPermissionMessage(
      `You don't have permission to ${action}. Your role is ${user.role}. You can view and analyze the information, but you cannot make changes.`
    );

    window.setTimeout(() => {
      setPermissionMessage(null);
    }, 4000);
  };

  const closePermissionMessage = () => {
    setPermissionMessage(null);
  };

  /*
   * =========================================================
   * LOCAL DATA
   * =========================================================
   */

  const [projects, setProjects] =
    useState<Project[]>(() => {
      const saved =
        localStorage.getItem('pf_projects');

      return saved
        ? JSON.parse(saved)
        : initialProjects;
    });

  const [tasks, setTasks] =
    useState<Task[]>(() => {
      const saved =
        localStorage.getItem('pf_tasks');

      return saved
        ? JSON.parse(saved)
        : initialTasks;
    });

  const [expenses, setExpenses] =
    useState<Expense[]>(() => {
      const saved =
        localStorage.getItem('pf_expenses');

      return saved
        ? JSON.parse(saved)
        : initialExpenses;
    });

  const [budgets, setBudgets] =
    useState<BudgetCategory[]>(() => {
      const saved =
        localStorage.getItem('pf_budgets');

      return saved
        ? JSON.parse(saved)
        : initialBudgets;
    });

  const [activities, setActivities] =
    useState<ActivityItem[]>(() => {
      const saved =
        localStorage.getItem('pf_activities');

      return saved
        ? JSON.parse(saved)
        : initialActivities;
    });

  const [notifications, setNotifications] =
    useState<NotificationItem[]>(() => {
      const saved =
        localStorage.getItem('pf_notifications');

      return saved
        ? JSON.parse(saved)
        : initialNotifications;
    });

  const [issues, setIssues] =
    useState<WorkspaceIssue[]>(() => {
      const saved =
        localStorage.getItem('pf_issues');

      return saved
        ? JSON.parse(saved)
        : initialIssues;
    });

  const [team, setTeam] =
    useState<TeamMember[]>(() => {
      const saved =
        localStorage.getItem('pf_team');

      return saved
        ? JSON.parse(saved)
        : initialTeam;
    });

  /*
   * =========================================================
   * LOCAL STORAGE SYNC
   * =========================================================
   */

  useEffect(() => {
    localStorage.setItem(
      'pf_projects',
      JSON.stringify(projects)
    );
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(
      'pf_tasks',
      JSON.stringify(tasks)
    );
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(
      'pf_expenses',
      JSON.stringify(expenses)
    );
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(
      'pf_budgets',
      JSON.stringify(budgets)
    );
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(
      'pf_activities',
      JSON.stringify(activities)
    );
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(
      'pf_notifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(
      'pf_issues',
      JSON.stringify(issues)
    );
  }, [issues]);

  useEffect(() => {
    localStorage.setItem(
      'pf_team',
      JSON.stringify(team)
    );
  }, [team]);

  /*
   * =========================================================
   * THEME
   * =========================================================
   */

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev =>
      prev === 'dark'
        ? 'light'
        : 'dark'
    );
  };

  /*
   * =========================================================
   * SEARCH SHORTCUT
   * =========================================================
   */

  useEffect(() => {
    const handleKeyDown = (
      e: KeyboardEvent
    ) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
  }, []);

  /*
   * =========================================================
   * LOGOUT
   * =========================================================
   */

  const logout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  /*
   * =========================================================
   * PROJECT ACTIONS
   * =========================================================
   */

  const addProject = async (
    p: Omit<
      Project,
      'id' |
      'code' |
      'spent' |
      'activeTasksCount' |
      'completedTasksCount'
    >
  ) => {
    if (!canManageProjects) {
      showPermissionDenied('create a project');
      return;
    }

    const newId =
      `proj-${Date.now()}`;

    const code =
      p.name.substring(0, 3).toUpperCase() +
      '-' +
      Math.floor(
        100 + Math.random() * 900
      );

    try {
      await api.createProject({
        name: p.name,
        code,
        description: p.description,
        department: p.department,
        budget: p.budget,
        startDate: p.startDate,
        endDate: p.endDate,
        leadId:
          p.lead?.id ||
          'user-1',
      });

      const newProj: Project = {
        ...p,
        id: newId,
        code,
        spent: 0,
        activeTasksCount: 0,
        completedTasksCount: 0,
      };

      setProjects(prev => [
        newProj,
        ...prev,
      ]);

      const act: ActivityItem = {
        id: `act-${Date.now()}`,
        user,
        action: 'created_project',
        details:
          `created project ${p.name}`,
        timestamp: 'Just now',
        projectId: newId,
      };

      setActivities(prev => [
        act,
        ...prev,
      ]);
    } catch (err) {
      console.error(
        'API createProject error:',
        err
      );

      showPermissionDenied('create this project');
    }
  };

  const updateProject = async (
    id: string,
    p: Partial<Project>
  ) => {
    if (!canManageProjects) {
      showPermissionDenied('edit this project');
      return;
    }

    try {
      await api.updateProject(
        id,
        p
      );

      setProjects(prev =>
        prev.map(item =>
          item.id === id
            ? {
                ...item,
                ...p,
              }
            : item
        )
      );
    } catch (err) {
      console.error(
        'API updateProject error:',
        err
      );

      showPermissionDenied('edit this project');
    }
  };

  const deleteProject = async (
    id: string
  ) => {
    if (!canManageProjects) {
      showPermissionDenied('delete this project');
      return;
    }

    try {
      await api.deleteProject(id);

      setProjects(prev =>
        prev.filter(
          item => item.id !== id
        )
      );

      setTasks(prev =>
        prev.filter(
          task =>
            task.projectId !== id
        )
      );

      setExpenses(prev =>
        prev.filter(
          exp =>
            exp.projectId !== id
        )
      );

      if (
        selectedProjectId === id
      ) {
        setSelectedProjectId(null);
      }
    } catch (err) {
      console.error(
        'API deleteProject error:',
        err
      );

      showPermissionDenied('delete this project');
    }
  };

  /*
   * =========================================================
   * TASK ACTIONS
   * =========================================================
   */

  const addTask = async (
    t: Omit<
      Task,
      'id' |
      'progress' |
      'loggedHours'
    >
  ) => {
    if (!canManageTasks) {
      showPermissionDenied('create a task');
      return;
    }

    const newId =
      `task-${Date.now()}`;

    try {
      await api.createTask({
        title: t.title,
        description: t.description,
        projectId: t.projectId,
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
        assigneeId:
          t.assignee?.id ||
          'user-2',
        progress: 0,
        estimatedHours:
          t.estimatedHours,
        loggedHours: 0,
      });

      const newTask: Task = {
        ...t,
        id: newId,
        progress: 0,
        loggedHours: 0,
      };

      setTasks(prev => [
        newTask,
        ...prev,
      ]);

      setProjects(prev =>
        prev.map(p =>
          p.id === t.projectId
            ? {
                ...p,
                activeTasksCount:
                  p.activeTasksCount + 1,
              }
            : p
        )
      );
    } catch (err) {
      console.error(
        'API createTask error:',
        err
      );

      showPermissionDenied('create this task');
    }
  };

  const updateTaskStatus = async (
    taskId: string,
    status: TaskStatus
  ) => {
    if (!canManageTasks) {
      showPermissionDenied('change the task status');
      return;
    }

    const targetTask =
      tasks.find(
        t => t.id === taskId
      );

    if (!targetTask) return;

    const nextProgress =
      status === 'Done'
        ? 100
        : targetTask.progress === 100
          ? 50
          : targetTask.progress;

    try {
      await api.updateTask(
        taskId,
        {
          status,
          progress: nextProgress,
        }
      );

      setTasks(prev =>
        prev.map(t =>
          t.id === taskId
            ? {
                ...t,
                status,
                progress:
                  nextProgress,
              }
            : t
        )
      );

      if (status === 'Done') {
        const act: ActivityItem = {
          id: `act-${Date.now()}`,
          user,
          action: 'completed_task',
          details:
            `completed task ${targetTask.title}`,
          timestamp: 'Just now',
          projectId:
            targetTask.projectId,
        };

        setActivities(prev => [
          act,
          ...prev,
        ]);
      }
    } catch (err) {
      console.error(
        'API updateTask error:',
        err
      );

      showPermissionDenied('change this task');
    }
  };

  const deleteTask = async (
    taskId: string
  ) => {
    if (!canManageTasks) {
      showPermissionDenied('delete this task');
      return;
    }

    try {
      await api.deleteTask(taskId);

      setTasks(prev =>
        prev.filter(
          t => t.id !== taskId
        )
      );
    } catch (err) {
      console.error(
        'API deleteTask error:',
        err
      );

      showPermissionDenied('delete this task');
    }
  };

  /*
   * =========================================================
   * EXPENSE ACTIONS
   * =========================================================
   */

  const addExpense = async (
    e: Omit<
      Expense,
      'id' |
      'submittedDate' |
      'status' |
      'submittedBy'
    >
  ) => {
    if (!canManageExpenses) {
      showPermissionDenied('create an expense');
      return;
    }

    const newId =
      `exp-${Date.now()}`;

    const nowStr =
      new Date()
        .toISOString()
        .replace('T', ' ')
        .substring(0, 16);

    try {
      await api.createExpense({
        title: e.title,
        category: e.category,
        amount: e.amount,
        projectId: e.projectId,
        notes: e.notes,
        submittedById: user.id,
      });

      const newExp: Expense = {
        ...e,
        id: newId,
        submittedDate: nowStr,
        status: 'Pending',
        submittedBy: user,
      };

      setExpenses(prev => [
        newExp,
        ...prev,
      ]);

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Expense Submitted',
        message:
          `${e.title} ($${e.amount.toLocaleString()}) submitted for approval.`,
        type: 'approval',
        timestamp: 'Just now',
        read: false,
      };

      setNotifications(prev => [
        notif,
        ...prev,
      ]);
    } catch (err) {
      console.error(
        'API createExpense error:',
        err
      );

      showPermissionDenied('create this expense');
    }
  };

  const approveExpense = async (
    id: string
  ) => {
    if (!canManageExpenses) {
      showPermissionDenied('approve an expense');
      return;
    }

    const target =
      expenses.find(
        e => e.id === id
      );

    if (!target) return;

    try {
      await api.approveExpense(id);

      setExpenses(prev =>
        prev.map(e =>
          e.id === id
            ? {
                ...e,
                status: 'Approved',
              }
            : e
        )
      );

      if (target.projectId) {
        setProjects(prev =>
          prev.map(p =>
            p.id === target.projectId
              ? {
                  ...p,
                  spent:
                    p.spent +
                    target.amount,
                }
              : p
          )
        );
      }

      const act: ActivityItem = {
        id: `act-${Date.now()}`,
        user,
        action: 'approved_expense',
        details:
          `approved expense for ${target.projectName} ($${target.amount.toLocaleString()})`,
        timestamp: 'Just now',
        projectId:
          target.projectId,
      };

      setActivities(prev => [
        act,
        ...prev,
      ]);
    } catch (err) {
      console.error(
        'API approveExpense error:',
        err
      );

      showPermissionDenied('approve this expense');
    }
  };

  const rejectExpense = async (
    id: string
  ) => {
    if (!canManageExpenses) {
      showPermissionDenied('reject an expense');
      return;
    }

    try {
      await api.rejectExpense(id);

      setExpenses(prev =>
        prev.map(e =>
          e.id === id
            ? {
                ...e,
                status: 'Rejected',
              }
            : e
        )
      );
    } catch (err) {
      console.error(
        'API rejectExpense error:',
        err
      );

      showPermissionDenied('reject this expense');
    }
  };

  /*
   * =========================================================
   * TEAM
   * =========================================================
   */

  const addTeamMember = async (
    m: Omit<
      TeamMember,
      'id' |
      'initials' |
      'activeProjects'
    >
  ) => {
    if (!canManageTeam) {
      showPermissionDenied('add a team member');
      return;
    }

    const initials =
      m.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();

    try {
      await api.addTeamMember({
        name: m.name,
        email: m.email,
        role: m.role,
        department:
          m.department,
      });

      const newMember: TeamMember = {
        ...m,
        id: `user-${Date.now()}`,
        initials,
        activeProjects: 0,
      };

      setTeam(prev => [
        ...prev,
        newMember,
      ]);
    } catch (err) {
      console.error(
        'API addTeamMember error:',
        err
      );

      showPermissionDenied('add this team member');
    }
  };

  /*
   * =========================================================
   * NOTIFICATIONS
   * =========================================================
   */

  const markNotificationRead =
    async (id: string) => {
      setNotifications(prev =>
        prev.map(n =>
          n.id === id
            ? {
                ...n,
                read: true,
              }
            : n
        )
      );

      try {
        await api.markNotificationRead(id);
      } catch (err) {
        console.error(
          'API markNotificationRead error:',
          err
        );
      }
    };

  const markAllNotificationsRead =
    async () => {
      setNotifications(prev =>
        prev.map(n => ({
          ...n,
          read: true,
        }))
      );

      try {
        await api.markAllNotificationsRead();
      } catch (err) {
        console.error(
          'API markAllNotificationsRead error:',
          err
        );
      }
    };

  /*
   * =========================================================
   * ISSUES
   * =========================================================
   */

  const resolveIssue = async (
    id: string
  ) => {
    if (!canEdit) {
      showPermissionDenied('resolve an issue');
      return;
    }

    try {
      await api.resolveIssue(id);

      setIssues(prev =>
        prev.filter(
          i => i.id !== id
        )
      );
    } catch (err) {
      console.error(
        'API resolveIssue error:',
        err
      );

      showPermissionDenied('resolve this issue');
    }
  };

  /*
   * =========================================================
   * PROVIDER
   * =========================================================
   */

  return (
    <AppContext.Provider
      value={{
        currentTab,
        setCurrentTab,

        theme,
        setTheme,
        toggleTheme,

        isSidebarOpen,
        setIsSidebarOpen,

        isSearchOpen,
        setIsSearchOpen,

        isNewProjectOpen,
        setIsNewProjectOpen,

        isNewTaskOpen,
        setIsNewTaskOpen,

        isNewExpenseOpen,
        setIsNewExpenseOpen,

        isIssuesOpen,
        setIsIssuesOpen,

        isNotificationsOpen,
        setIsNotificationsOpen,

        selectedProjectId,
        setSelectedProjectId,

        user,

        canEdit,
        canManageProjects,
        canManageTasks,
        canManageExpenses,
        canManageTeam,

        permissionMessage,
        showPermissionDenied,
        closePermissionMessage,

        projects,
        tasks,
        expenses,
        budgets,
        activities,
        notifications,
        issues,
        team,

        logout,

        addProject,
        updateProject,
        deleteProject,

        addTask,
        updateTaskStatus,
        deleteTask,

        addExpense,
        approveExpense,
        rejectExpense,

        addTeamMember,

        markNotificationRead,
        markAllNotificationsRead,

        resolveIssue,
      }}
    >
      {children}

      {/* PERMISSION POPUP */}
      {permissionMessage && (
        <div className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center px-4">
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#111722] shadow-2xl shadow-black/30 overflow-hidden">
            <div className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-11 h-11 rounded-full bg-red-100 dark:bg-red-950/60 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-red-600 dark:text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v4m0 4h.01M10.3 3.8l-8 14A2 2 0 004 21h16a2 2 0 001.7-3.2l-8-14a2 2 0 00-3.4 0z"
                    />
                  </svg>
                </div>

                <div className="flex-1">
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                    Permission Denied
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {permissionMessage}
                  </p>
                </div>

                <button
                  onClick={closePermissionMessage}
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                  aria-label="Close"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="mt-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/70 px-3 py-2.5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    Current role:
                  </span>{' '}
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context =
    useContext(AppContext);

  if (!context) {
    throw new Error(
      'useApp must be used within an AppProvider'
    );
  }

  return context;
};