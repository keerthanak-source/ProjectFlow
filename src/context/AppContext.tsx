import React, { createContext, useContext, useState, useEffect } from 'react';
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
  ExpenseStatus,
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
  
  // Data State
  user: TeamMember;
  projects: Project[];
  tasks: Task[];
  expenses: Expense[];
  budgets: BudgetCategory[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  issues: WorkspaceIssue[];
  team: TeamMember[];

  // Actions
  addProject: (p: Omit<Project, 'id' | 'code' | 'spent' | 'activeTasksCount' | 'completedTasksCount'>) => void;
  updateProject: (id: string, p: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  addTask: (t: Omit<Task, 'id' | 'progress' | 'loggedHours'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;

  addExpense: (e: Omit<Expense, 'id' | 'submittedDate' | 'status' | 'submittedBy'>) => void;
  approveExpense: (id: string) => void;
  rejectExpense: (id: string) => void;

  addTeamMember: (m: Omit<TeamMember, 'id' | 'initials' | 'activeProjects'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resolveIssue: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState<boolean>(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState<boolean>(false);
  const [isNewExpenseOpen, setIsNewExpenseOpen] = useState<boolean>(false);
  const [isIssuesOpen, setIsIssuesOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Local storage setup or fallback to mock data
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('pf_projects');
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('pf_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('pf_expenses');
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [budgets, setBudgets] = useState<BudgetCategory[]>(() => {
    const saved = localStorage.getItem('pf_budgets');
    return saved ? JSON.parse(saved) : initialBudgets;
  });

  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    const saved = localStorage.getItem('pf_activities');
    return saved ? JSON.parse(saved) : initialActivities;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('pf_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [issues, setIssues] = useState<WorkspaceIssue[]>(() => {
    const saved = localStorage.getItem('pf_issues');
    return saved ? JSON.parse(saved) : initialIssues;
  });

  const [team, setTeam] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem('pf_team');
    return saved ? JSON.parse(saved) : initialTeam;
  });

  // Sync to local storage
  useEffect(() => { localStorage.setItem('pf_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('pf_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('pf_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('pf_budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('pf_activities', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('pf_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('pf_issues', JSON.stringify(issues)); }, [issues]);
  useEffect(() => { localStorage.setItem('pf_team', JSON.stringify(team)); }, [team]);

  // Handle document theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Shortcut key ⌘K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch initial data from server API on mount
  useEffect(() => {
    async function loadApiData() {
      try {
        const [p, t, e, b, tm, n, iss] = await Promise.all([
          api.getProjects(),
          api.getTasks(),
          api.getExpenses(),
          api.getBudgets(),
          api.getTeam(),
          api.getNotifications(),
          api.getIssues(),
        ]);
        if (p) setProjects(p);
        if (t) setTasks(t);
        if (e) setExpenses(e);
        if (b) setBudgets(b);
        if (tm) setTeam(tm);
        if (n) setNotifications(n);
        if (iss) setIssues(iss);
      } catch (err) {
        console.warn('Backend API connection fallback to local state:', err);
      }
    }
    loadApiData();
  }, []);

  // Action handlers connected to backend REST API
  const addProject = async (p: Omit<Project, 'id' | 'code' | 'spent' | 'activeTasksCount' | 'completedTasksCount'>) => {
    const newId = `proj-${Date.now()}`;
    const code = p.name.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
    const newProj: Project = {
      ...p,
      id: newId,
      code,
      spent: 0,
      activeTasksCount: 0,
      completedTasksCount: 0,
    };
    setProjects(prev => [newProj, ...prev]);

    try {
      await api.createProject({
        name: p.name,
        code,
        description: p.description,
        department: p.department,
        budget: p.budget,
        startDate: p.startDate,
        endDate: p.endDate,
        leadId: p.lead?.id || 'user-1',
      });
    } catch (err) {
      console.error('API createProject error:', err);
    }

    const act: ActivityItem = {
      id: `act-${Date.now()}`,
      user: currentUser,
      action: 'created_project',
      details: `created project ${p.name}`,
      timestamp: 'Just now',
      projectId: newId,
    };
    setActivities(prev => [act, ...prev]);
  };

  const updateProject = async (id: string, p: Partial<Project>) => {
    setProjects(prev => prev.map(item => (item.id === id ? { ...item, ...p } : item)));
    try {
      await api.updateProject(id, p);
    } catch (err) {
      console.error('API updateProject error:', err);
    }
  };

  const deleteProject = async (id: string) => {
    setProjects(prev => prev.filter(item => item.id !== id));
    setTasks(prev => prev.filter(task => task.projectId !== id));
    setExpenses(prev => prev.filter(exp => exp.projectId !== id));
    if (selectedProjectId === id) setSelectedProjectId(null);
    try {
      await api.deleteProject(id);
    } catch (err) {
      console.error('API deleteProject error:', err);
    }
  };

  const addTask = async (t: Omit<Task, 'id' | 'progress' | 'loggedHours'>) => {
    const newId = `task-${Date.now()}`;
    const newTask: Task = {
      ...t,
      id: newId,
      progress: 0,
      loggedHours: 0,
    };
    setTasks(prev => [newTask, ...prev]);

    setProjects(prev =>
      prev.map(p =>
        p.id === t.projectId
          ? { ...p, activeTasksCount: p.activeTasksCount + 1 }
          : p
      )
    );

    try {
      await api.createTask({
        title: t.title,
        description: t.description,
        projectId: t.projectId,
        priority: t.priority,
        dueDate: t.dueDate,
        assigneeId: t.assignee?.id || 'user-2',
        estimatedHours: t.estimatedHours,
      });
    } catch (err) {
      console.error('API createTask error:', err);
    }
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const isNowDone = status === 'Done';
          const newProgress = isNowDone ? 100 : t.progress === 100 ? 50 : t.progress;
          return { ...t, status, progress: newProgress };
        }
        return t;
      })
    );

    try {
      await api.updateTask(taskId, { status });
    } catch (err) {
      console.error('API updateTask error:', err);
    }

    const targetTask = tasks.find(t => t.id === taskId);
    if (targetTask && status === 'Done') {
      const act: ActivityItem = {
        id: `act-${Date.now()}`,
        user: currentUser,
        action: 'completed_task',
        details: `completed task ${targetTask.title}`,
        timestamp: 'Just now',
        projectId: targetTask.projectId,
      };
      setActivities(prev => [act, ...prev]);
    }
  };

  const deleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await api.deleteTask(taskId);
    } catch (err) {
      console.error('API deleteTask error:', err);
    }
  };

  const addExpense = async (e: Omit<Expense, 'id' | 'submittedDate' | 'status' | 'submittedBy'>) => {
    const newId = `exp-${Date.now()}`;
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newExp: Expense = {
      ...e,
      id: newId,
      submittedDate: nowStr,
      status: 'Pending',
      submittedBy: currentUser,
    };
    setExpenses(prev => [newExp, ...prev]);

    try {
      await api.createExpense({
        title: e.title,
        category: e.category,
        amount: e.amount,
        projectId: e.projectId,
        notes: e.notes,
      });
    } catch (err) {
      console.error('API createExpense error:', err);
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Expense Submitted',
      message: `${e.title} ($${e.amount.toLocaleString()}) submitted for approval.`,
      type: 'approval',
      timestamp: 'Just now',
      read: false,
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const approveExpense = async (id: string) => {
    const target = expenses.find(e => e.id === id);
    if (!target) return;

    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, status: 'Approved' } : e)));

    if (target.projectId) {
      setProjects(prev =>
        prev.map(p =>
          p.id === target.projectId
            ? { ...p, spent: p.spent + target.amount }
            : p
        )
      );
    }

    setBudgets(prev =>
      prev.map(b => {
        const proj = projects.find(p => p.id === target.projectId);
        if (proj && b.department === proj.department) {
          return {
            ...b,
            spent: b.spent + target.amount,
            remaining: Math.max(0, b.allocated - (b.spent + target.amount)),
          };
        }
        return b;
      })
    );

    try {
      await api.approveExpense(id);
    } catch (err) {
      console.error('API approveExpense error:', err);
    }

    const act: ActivityItem = {
      id: `act-${Date.now()}`,
      user: currentUser,
      action: 'approved_expense',
      details: `approved expense for ${target.projectName} ($${target.amount.toLocaleString()})`,
      timestamp: 'Just now',
      projectId: target.projectId,
    };
    setActivities(prev => [act, ...prev]);
  };

  const rejectExpense = async (id: string) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, status: 'Rejected' } : e)));
    try {
      await api.rejectExpense(id);
    } catch (err) {
      console.error('API rejectExpense error:', err);
    }
  };

  const addTeamMember = async (m: Omit<TeamMember, 'id' | 'initials' | 'activeProjects'>) => {
    const initials = m.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
    const newMember: TeamMember = {
      ...m,
      id: `user-${Date.now()}`,
      initials,
      activeProjects: 0,
    };
    setTeam(prev => [...prev, newMember]);

    try {
      await api.addTeamMember({
        name: m.name,
        email: m.email,
        role: m.role,
        department: m.department,
      });
    } catch (err) {
      console.error('API addTeamMember error:', err);
    }
  };

  const markNotificationRead = async (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.markNotificationRead(id);
    } catch (err) {
      console.error('API markNotificationRead error:', err);
    }
  };

  const markAllNotificationsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      await api.markAllNotificationsRead();
    } catch (err) {
      console.error('API markAllNotificationsRead error:', err);
    }
  };

  const resolveIssue = async (id: string) => {
    setIssues(prev => prev.filter(i => i.id !== id));
    try {
      await api.resolveIssue(id);
    } catch (err) {
      console.error('API resolveIssue error:', err);
    }
  };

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
        user: currentUser,
        projects,
        tasks,
        expenses,
        budgets,
        activities,
        notifications,
        issues,
        team,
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
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
