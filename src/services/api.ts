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

const AUTH_TOKEN_KEY = 'projectflow_access_token';

/* =========================================================
   AUTH TOKEN HELPERS
========================================================= */

export const getAuthToken = (): string | null => {
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const clearAuthToken = (): void => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
};

/* =========================================================
   COMMON HEADERS
========================================================= */

const getAuthHeaders = (
  includeJson = false,
): Record<string, string> => {
  const headers: Record<string, string> = {};

  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getAuthToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

/* =========================================================
   RESPONSE HANDLER
========================================================= */

const parseResponse = async (
  res: Response,
) => {
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data?.error ||
        data?.message ||
        `Request failed (${res.status})`,
    );
  }

  return data;
};

/* =========================================================
   API
========================================================= */

export const api = {
  /* =======================================================
     HEALTH
  ======================================================= */

  async getHealth() {
    const res = await fetch(
      `${API_BASE}/health`,
    );

    return parseResponse(res);
  },

  /* =======================================================
     AUTHENTICATION
  ======================================================= */

  /**
   * LOGIN
   */
  async login(
    email: string,
    password: string,
  ) {
    const res = await fetch(
      `${API_BASE}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      },
    );

    const data = await parseResponse(res);

    /*
     * Save token automatically when backend returns one.
     */
    const token =
      data?.accessToken ||
      data?.token ||
      data?.data?.accessToken ||
      data?.data?.token;

    if (token) {
      setAuthToken(token);
    }

    return data;
  },

  /**
   * REGISTER
   *
   * Supports the registration form:
   * name
   * email
   * password
   * confirm password is validated in Login.tsx
   */
  async register(
    name: string,
    email: string,
    password: string,
  ) {
    const res = await fetch(
      `${API_BASE}/auth/register`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      },
    );

    return parseResponse(res);
  },

  /**
   * Alternative signup method.
   *
   * This is useful if your existing backend uses
   * /auth/signup instead of /auth/register.
   */
  async signup(
    name: string,
    email: string,
    password: string,
    role?: string,
    department?: string,
  ) {
    const res = await fetch(
      `${API_BASE}/auth/signup`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
          ...(role ? { role } : {}),
          ...(department
            ? { department }
            : {}),
        }),
      },
    );

    return parseResponse(res);
  },

  /**
   * CURRENT USER
   */
  async getCurrentUser(
    accessToken?: string,
  ) {
    const token =
      accessToken || getAuthToken();

    if (!token) {
      throw new Error(
        'No authentication token found.',
      );
    }

    const res = await fetch(
      `${API_BASE}/auth/me`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return parseResponse(res);
  },

  /**
   * LOGOUT
   */
  async logout() {
    const token = getAuthToken();

    try {
      if (token) {
        const res = await fetch(
          `${API_BASE}/auth/logout`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        await res
          .json()
          .catch(() => ({}));
      }
    } finally {
      clearAuthToken();
    }

    return {
      success: true,
    };
  },

  /**
   * FORGOT PASSWORD
   */
  async forgotPassword(
    email: string,
  ) {
    const res = await fetch(
      `${API_BASE}/auth/forgot-password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
        }),
      },
    );

    return parseResponse(res);
  },

  /**
   * RESET PASSWORD
   */
  async resetPassword(
    email: string,
    otp: string,
    newPassword: string,
  ) {
    const res = await fetch(
      `${API_BASE}/auth/reset-password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          otp,
          newPassword,
        }),
      },
    );

    return parseResponse(res);
  },

  /* =======================================================
     PROJECTS
  ======================================================= */

  async getProjects(): Promise<Project[]> {
    const res = await fetch(
      `${API_BASE}/projects`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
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
    const res = await fetch(
      `${API_BASE}/projects`,
      {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(project),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async updateProject(
    id: string,
    updates: Partial<Project>,
  ): Promise<Project> {
    const res = await fetch(
      `${API_BASE}/projects/${id}`,
      {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(updates),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async deleteProject(
    id: string,
  ): Promise<boolean> {
    const res = await fetch(
      `${API_BASE}/projects/${id}`,
      {
        method: 'DELETE',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.success;
  },

  /* =======================================================
     TASKS
  ======================================================= */

  async getTasks(
    projectId?: string,
  ): Promise<Task[]> {
    const url = projectId
      ? `${API_BASE}/tasks?projectId=${encodeURIComponent(
          projectId,
        )}`
      : `${API_BASE}/tasks`;

    const res = await fetch(url, {
      headers: getAuthHeaders(),
    });

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async createTask(task: {
    title: string;
    description: string;
    projectId: string;
    priority: string;
    dueDate: string;
    assigneeId: string;
    estimatedHours: number;
    status?: Task['status'];
    progress?: number;
    loggedHours?: number;
  }): Promise<Task> {
    const payload = {
      title: task.title,
      description: task.description,
      projectId: task.projectId,
      priority: task.priority,
      status:
        task.status ?? 'To Do',
      dueDate: task.dueDate,
      assigneeId: task.assigneeId,
      progress:
        task.progress ?? 0,
      estimatedHours:
        task.estimatedHours,
      loggedHours:
        task.loggedHours ?? 0,
    };

    const res = await fetch(
      `${API_BASE}/tasks`,
      {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async updateTask(
    id: string,
    updates: Partial<Task> & {
      assigneeId?: string;
    },
  ): Promise<Task> {
    const res = await fetch(
      `${API_BASE}/tasks/${id}`,
      {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(updates),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async deleteTask(
    id: string,
  ): Promise<boolean> {
    const res = await fetch(
      `${API_BASE}/tasks/${id}`,
      {
        method: 'DELETE',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.success;
  },

  /* =======================================================
     EXPENSES
  ======================================================= */

  async getExpenses(
    status?: string,
    category?: string,
  ): Promise<Expense[]> {
    const params =
      new URLSearchParams();

    if (status) {
      params.append(
        'status',
        status,
      );
    }

    if (category) {
      params.append(
        'category',
        category,
      );
    }

    const query =
      params.toString();

    const res = await fetch(
      `${API_BASE}/expenses${
        query ? `?${query}` : ''
      }`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async createExpense(expense: {
    title: string;
    category: string;
    amount: number;
    projectId: string;
    notes?: string;
    submittedById?: string;
  }): Promise<Expense> {
    const payload = {
      title: expense.title,
      category: expense.category,
      amount: expense.amount,
      projectId:
        expense.projectId,
      notes: expense.notes,
      submittedById:
        expense.submittedById ??
        'user-0',
    };

    const res = await fetch(
      `${API_BASE}/expenses`,
      {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async approveExpense(
    id: string,
  ): Promise<Expense> {
    const res = await fetch(
      `${API_BASE}/expenses/${id}/approve`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  async rejectExpense(
    id: string,
  ): Promise<Expense> {
    const res = await fetch(
      `${API_BASE}/expenses/${id}/reject`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  /* =======================================================
     BUDGETS
  ======================================================= */

  async getBudgets(): Promise<
    BudgetCategory[]
  > {
    const res = await fetch(
      `${API_BASE}/budgets`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async updateBudget(
    id: string,
    allocated: number,
  ): Promise<BudgetCategory> {
    const res = await fetch(
      `${API_BASE}/budgets/${id}`,
      {
        method: 'PUT',
        headers:
          getAuthHeaders(true),
        body: JSON.stringify({
          allocated,
        }),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  /* =======================================================
     TEAM
  ======================================================= */

  async getTeam(): Promise<
    TeamMember[]
  > {
    const res = await fetch(
      `${API_BASE}/team`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async addTeamMember(member: {
    name: string;
    email: string;
    role: string;
    department: string;
  }): Promise<TeamMember> {
    const res = await fetch(
      `${API_BASE}/team`,
      {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(member),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  /* =======================================================
     NOTIFICATIONS
  ======================================================= */

  async getNotifications(): Promise<
    NotificationItem[]
  > {
    const res = await fetch(
      `${API_BASE}/notifications`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async markAllNotificationsRead(): Promise<boolean> {
    const res = await fetch(
      `${API_BASE}/notifications/read-all`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.success;
  },

  async markNotificationRead(
    id: string,
  ): Promise<NotificationItem> {
    const res = await fetch(
      `${API_BASE}/notifications/${id}/read`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  /* =======================================================
     ISSUES
  ======================================================= */

  async getIssues(): Promise<
    WorkspaceIssue[]
  > {
    const res = await fetch(
      `${API_BASE}/issues`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data || [];
  },

  async resolveIssue(
    id: string,
  ): Promise<boolean> {
    const res = await fetch(
      `${API_BASE}/issues/${id}/resolve`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.success;
  },

  /* =======================================================
     ANALYTICS
  ======================================================= */

  async getAnalyticsSummary() {
    const res = await fetch(
      `${API_BASE}/analytics`,
      {
        headers: getAuthHeaders(),
      },
    );

    const data =
      await parseResponse(res);

    return data.data;
  },

  /* =======================================================
     AI
  ======================================================= */

  async analyzeProject(
    projectId: string,
  ) {
    const res = await fetch(
      `${API_BASE}/ai/analyze-project`,
      {
        method: 'POST',
        headers:
          getAuthHeaders(true),
        body: JSON.stringify({
          projectId,
        }),
      },
    );

    const data =
      await parseResponse(res);

    return data.analysis;
  },
};