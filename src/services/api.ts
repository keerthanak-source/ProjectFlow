import {
  Project,
  Task,
  Expense,
  BudgetCategory,
  TeamMember,
  NotificationItem,
  WorkspaceIssue,
} from '../types';

const API_BASE = '/api';

export const api = {
  // Health
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`);
    const data = await res.json();
    return data.data;
  },

  async createProject(project: {
    name: string;
    code: string;
    description: string;
    department: string;
    budget: number;
    startDate: string;
    endDate: string;
    leadId: string;
  }): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    const data = await res.json();
    return data.data;
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    return data.data;
  },

  async deleteProject(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/projects/${id}`, { method: 'DELETE' });
    const data = await res.json();
    return data.success;
  },

  // Tasks
  async getTasks(projectId?: string): Promise<Task[]> {
    const url = projectId ? `${API_BASE}/tasks?projectId=${projectId}` : `${API_BASE}/tasks`;
    const res = await fetch(url);
    const data = await res.json();
    return data.data;
  },

  async createTask(task: {
    title: string;
    description: string;
    projectId: string;
    priority: string;
    dueDate: string;
    assigneeId: string;
    estimatedHours: number;
  }): Promise<Task> {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    const data = await res.json();
    return data.data;
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    return data.data;
  },

  async deleteTask(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
    const data = await res.json();
    return data.success;
  },

  // Expenses
  async getExpenses(status?: string, category?: string): Promise<Expense[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (category) params.append('category', category);
    const res = await fetch(`${API_BASE}/expenses?${params.toString()}`);
    const data = await res.json();
    return data.data;
  },

  async createExpense(expense: {
    title: string;
    category: string;
    amount: number;
    projectId: string;
    notes?: string;
  }): Promise<Expense> {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    const data = await res.json();
    return data.data;
  },

  async approveExpense(id: string): Promise<Expense> {
    const res = await fetch(`${API_BASE}/expenses/${id}/approve`, { method: 'PUT' });
    const data = await res.json();
    return data.data;
  },

  async rejectExpense(id: string): Promise<Expense> {
    const res = await fetch(`${API_BASE}/expenses/${id}/reject`, { method: 'PUT' });
    const data = await res.json();
    return data.data;
  },

  // Budgets
  async getBudgets(): Promise<BudgetCategory[]> {
    const res = await fetch(`${API_BASE}/budgets`);
    const data = await res.json();
    return data.data;
  },

  async updateBudget(id: string, allocated: number): Promise<BudgetCategory> {
    const res = await fetch(`${API_BASE}/budgets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ allocated }),
    });
    const data = await res.json();
    return data.data;
  },

  // Team
  async getTeam(): Promise<TeamMember[]> {
    const res = await fetch(`${API_BASE}/team`);
    const data = await res.json();
    return data.data;
  },

  async addTeamMember(member: {
    name: string;
    email: string;
    role: string;
    department: string;
  }): Promise<TeamMember> {
    const res = await fetch(`${API_BASE}/team`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(member),
    });
    const data = await res.json();
    return data.data;
  },

  // Notifications
  async getNotifications(): Promise<NotificationItem[]> {
    const res = await fetch(`${API_BASE}/notifications`);
    const data = await res.json();
    return data.data;
  },

  async markAllNotificationsRead(): Promise<boolean> {
    const res = await fetch(`${API_BASE}/notifications/read-all`, { method: 'PUT' });
    const data = await res.json();
    return data.success;
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PUT' });
    const data = await res.json();
    return data.data;
  },

  // Issues
  async getIssues(): Promise<WorkspaceIssue[]> {
    const res = await fetch(`${API_BASE}/issues`);
    const data = await res.json();
    return data.data;
  },

  async resolveIssue(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/issues/${id}/resolve`, { method: 'PUT' });
    const data = await res.json();
    return data.success;
  },

  // Analytics
  async getAnalyticsSummary() {
    const res = await fetch(`${API_BASE}/analytics`);
    const data = await res.json();
    return data.data;
  },

  // AI Project Health Analysis
  async analyzeProject(projectId: string) {
    const res = await fetch(`${API_BASE}/ai/analyze-project`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
    });
    const data = await res.json();
    return data.analysis;
  },
};
