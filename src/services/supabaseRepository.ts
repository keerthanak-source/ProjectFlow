import { BudgetCategory, Expense, NotificationItem, Project, Task, TeamMember, WorkspaceIssue } from '../types';
import { getSupabaseServer } from './supabaseServer';
import {
  initialBudgets,
  initialExpenses,
  initialIssues,
  initialNotifications,
  initialProjects,
  initialTasks,
  teamMembers,
} from '../data/mockData';

type TeamRow = {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  initials: string;
  role: TeamMember['role'];
  department: string;
  active_projects: number;
  status: TeamMember['status'];
};

type ProjectRow = {
  id: string;
  name: string;
  code: string;
  description: string;
  department: string;
  lead_id: string;
  status: Project['status'];
  progress: number;
  budget: number | string;
  spent: number | string;
  start_date: string;
  end_date: string;
  active_tasks_count: number;
  completed_tasks_count: number;
};

export async function seedIfEmpty(): Promise<boolean> {
  const supabase = getSupabaseServer();
  const { count, error: countError } = await supabase
    .from('team_members')
    .select('id', { count: 'exact', head: true });
  if (countError) throw countError;
  if ((count || 0) > 0) return false;

  const { error: teamError } = await supabase.from('team_members').insert(teamMembers.map(member => ({
    id: member.id,
    name: member.name,
    email: member.email,
    avatar: member.avatar || null,
    initials: member.initials,
    role: member.role,
    department: member.department,
    active_projects: member.activeProjects,
    status: member.status,
  })));
  if (teamError) throw teamError;

  const { error: projectError } = await supabase.from('projects').insert(initialProjects.map(project => ({
    id: project.id,
    name: project.name,
    code: project.code,
    description: project.description,
    department: project.department,
    lead_id: project.lead.id,
    status: project.status,
    progress: project.progress,
    budget: project.budget,
    spent: project.spent,
    start_date: project.startDate,
    end_date: project.endDate,
    active_tasks_count: project.activeTasksCount,
    completed_tasks_count: project.completedTasksCount,
  })));
  if (projectError) throw projectError;

  const { error: membershipError } = await supabase.from('project_members').insert(
    initialProjects.flatMap(project => project.members.map(member => ({ project_id: project.id, member_id: member.id }))),
  );
  if (membershipError) throw membershipError;

  const { error: taskError } = await supabase.from('tasks').insert(initialTasks.map(task => ({
    id: task.id,
    title: task.title,
    description: task.description,
    project_id: task.projectId,
    assignee_id: task.assignee.id,
    priority: task.priority,
    status: task.status,
    due_date: task.dueDate,
    progress: task.progress,
    estimated_hours: task.estimatedHours,
    logged_hours: task.loggedHours,
  })));
  if (taskError) throw taskError;

  const { error: expenseError } = await supabase.from('expenses').insert(initialExpenses.map(expense => ({
    id: expense.id,
    title: expense.title,
    category: expense.category,
    amount: expense.amount,
    project_id: expense.projectId,
    submitted_by_id: expense.submittedBy.id,
    submitted_date: Number.isNaN(Date.parse(expense.submittedDate)) ? new Date().toISOString() : new Date(expense.submittedDate).toISOString(),
    status: expense.status,
    receipt_url: expense.receiptUrl || null,
    notes: expense.notes || null,
  })));
  if (expenseError) throw expenseError;

  const { error: budgetError } = await supabase.from('budgets').insert(initialBudgets.map(budget => ({
    id: budget.id,
    department: budget.department,
    allocated: budget.allocated,
    spent: budget.spent,
    remaining: budget.remaining,
    project_count: budget.projectCount,
  })));
  if (budgetError) throw budgetError;

  const { error: notificationError } = await supabase.from('notifications').insert(initialNotifications.map(notification => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    timestamp: notification.timestamp,
    read: notification.read,
  })));
  if (notificationError) throw notificationError;

  const { error: issueError } = await supabase.from('issues').insert(initialIssues.map(issue => ({
    id: issue.id,
    title: issue.title,
    description: issue.description,
    severity: issue.severity,
    category: issue.category,
    project_id: issue.projectId || null,
    date: issue.date,
  })));
  if (issueError) throw issueError;

  return true;
}

function toTeamMember(row: TeamRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: row.avatar || undefined,
    initials: row.initials,
    role: row.role,
    department: row.department,
    activeProjects: Number(row.active_projects),
    status: row.status,
  };
}

function toProject(row: ProjectRow, teams: Map<string, TeamMember>, members: TeamMember[] = []): Project {
  const lead = teams.get(row.lead_id);
  if (!lead) throw new Error(`Project ${row.id} references missing lead ${row.lead_id}`);
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    description: row.description,
    department: row.department,
    lead,
    members,
    status: row.status,
    progress: Number(row.progress),
    budget: Number(row.budget),
    spent: Number(row.spent),
    startDate: row.start_date,
    endDate: row.end_date,
    activeTasksCount: Number(row.active_tasks_count),
    completedTasksCount: Number(row.completed_tasks_count),
  };
}

async function getTeams(): Promise<Map<string, TeamMember>> {
  const { data, error } = await getSupabaseServer().from('team_members').select('*');
  if (error) throw error;
  return new Map((data as TeamRow[]).map(row => [row.id, toTeamMember(row)]));
}

export async function listProjects(): Promise<Project[]> {
  const supabase = getSupabaseServer();
  const teams = await getTeams();
  const [{ data: rows, error: projectError }, { data: memberships, error: memberError }, { data: taskRows, error: taskError }] = await Promise.all([
    supabase.from('projects').select('*').order('created_at', { ascending: false }),
    supabase.from('project_members').select('project_id, member_id'),
    supabase.from('tasks').select('project_id, status'),
  ]);
  if (projectError) throw projectError;
  if (memberError) throw memberError;
  if (taskError) throw taskError;

  const membersByProject = new Map<string, TeamMember[]>();
  for (const membership of memberships || []) {
    const member = teams.get(membership.member_id);
    if (member) membersByProject.set(membership.project_id, [...(membersByProject.get(membership.project_id) || []), member]);
  }
  const counts = new Map<string, { active: number; completed: number }>();
  for (const task of taskRows || []) {
    const current = counts.get(task.project_id) || { active: 0, completed: 0 };
    if (task.status === 'Done') current.completed += 1;
    else current.active += 1;
    counts.set(task.project_id, current);
  }
  return (rows as ProjectRow[]).map(row => {
    const project = toProject(row, teams, membersByProject.get(row.id) || []);
    const taskCounts = counts.get(row.id);
    return taskCounts ? { ...project, activeTasksCount: taskCounts.active, completedTasksCount: taskCounts.completed } : project;
  });
}

export async function getProject(id: string): Promise<Project | null> {
  const projects = await listProjects();
  return projects.find(project => project.id === id) || null;
}

export async function createProject(input: {
  name: string;
  code: string;
  description: string;
  department: string;
  budget: number;
  startDate: string;
  endDate: string;
  leadId: string;
}): Promise<Project> {
  const supabase = getSupabaseServer();
  const id = `proj-${Date.now()}`;
  const { error } = await supabase.from('projects').insert({
    id,
    name: input.name,
    code: input.code,
    description: input.description,
    department: input.department,
    lead_id: input.leadId,
    status: 'Active',
    budget: input.budget,
    start_date: input.startDate,
    end_date: input.endDate,
  });
  if (error) throw error;
  const { error: memberError } = await supabase.from('project_members').insert([
    { project_id: id, member_id: input.leadId },
    { project_id: id, member_id: 'user-0' },
  ]);
  if (memberError) throw memberError;
  const project = await getProject(id);
  if (!project) throw new Error('Project was created but could not be loaded');
  return project;
}

export async function updateProject(id: string, updates: Partial<Project> & { leadId?: string }): Promise<Project | null> {
  const supabase = getSupabaseServer();
  const row: Record<string, unknown> = {};
  const fields: Record<string, string> = {
    name: 'name', code: 'code', description: 'description', department: 'department', status: 'status',
    progress: 'progress', budget: 'budget', spent: 'spent', startDate: 'start_date', endDate: 'end_date',
    activeTasksCount: 'active_tasks_count', completedTasksCount: 'completed_tasks_count', leadId: 'lead_id',
  };
  for (const [key, column] of Object.entries(fields)) {
    if (key in updates) row[column] = (updates as Record<string, unknown>)[key];
  }
  if (Object.keys(row).length) {
    const { error } = await supabase.from('projects').update(row).eq('id', id);
    if (error) throw error;
  }
  if (updates.members) {
    const { error: deleteError } = await supabase.from('project_members').delete().eq('project_id', id);
    if (deleteError) throw deleteError;
    const { error: insertError } = await supabase.from('project_members').insert(
      updates.members.map(member => ({ project_id: id, member_id: member.id })),
    );
    if (insertError) throw insertError;
  }
  return getProject(id);
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await getSupabaseServer().from('projects').delete().eq('id', id);
  if (error) throw error;
}

async function getTaskRelations() {
  const teams = await getTeams();
  const { data: projects, error } = await getSupabaseServer().from('projects').select('id, name');
  if (error) throw error;
  return { teams, projects: new Map((projects || []).map(project => [project.id, project.name])) };
}

export async function listTasks(projectId?: string): Promise<Task[]> {
  const supabase = getSupabaseServer();
  const { teams, projects } = await getTaskRelations();
  let query = supabase.from('tasks').select('*').order('created_at', { ascending: false });
  if (projectId) query = query.eq('project_id', projectId);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id,
    title: row.title,
    description: row.description,
    projectId: row.project_id,
    projectName: projects.get(row.project_id) || 'General Project',
    assignee: teams.get(row.assignee_id)!,
    priority: row.priority,
    status: row.status,
    dueDate: row.due_date,
    progress: Number(row.progress),
    estimatedHours: Number(row.estimated_hours),
    loggedHours: Number(row.logged_hours),
  }));
}

export async function createTask(input: Omit<Task, 'id' | 'projectName' | 'assignee'> & { assigneeId: string }): Promise<Task> {
  const id = `task-${Date.now()}`;
  const { error } = await getSupabaseServer().from('tasks').insert({
    id, title: input.title, description: input.description, project_id: input.projectId,
    assignee_id: input.assigneeId, priority: input.priority, status: input.status, due_date: input.dueDate,
    progress: input.progress, estimated_hours: input.estimatedHours, logged_hours: input.loggedHours,
  });
  if (error) throw error;
  const task = (await listTasks()).find(item => item.id === id);
  if (!task) throw new Error('Task was created but could not be loaded');
  return task;
}

export async function updateTask(id: string, updates: Partial<Task> & { assigneeId?: string }): Promise<Task | null> {
  const fields: Record<string, string> = {
    title: 'title', description: 'description', projectId: 'project_id', assigneeId: 'assignee_id', priority: 'priority',
    status: 'status', dueDate: 'due_date', progress: 'progress', estimatedHours: 'estimated_hours', loggedHours: 'logged_hours',
  };
  const row: Record<string, unknown> = {};
  for (const [key, column] of Object.entries(fields)) {
    if (key in updates) row[column] = (updates as Record<string, unknown>)[key];
  }
  if (Object.keys(row).length) {
    const { error } = await getSupabaseServer().from('tasks').update(row).eq('id', id);
    if (error) throw error;
  }
  return (await listTasks()).find(task => task.id === id) || null;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await getSupabaseServer().from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function listExpenses(status?: string, category?: string): Promise<Expense[]> {
  const supabase = getSupabaseServer();
  const teams = await getTeams();
  let query = supabase.from('expenses').select('*, projects(name)').order('submitted_date', { ascending: false });
  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id,
    title: row.title,
    category: row.category,
    amount: Number(row.amount),
    projectId: row.project_id,
    projectName: row.projects?.name || 'General Project',
    submittedBy: teams.get(row.submitted_by_id)!,
    submittedDate: new Date(row.submitted_date).toISOString().replace('T', ' ').slice(0, 16),
    status: row.status,
    receiptUrl: row.receipt_url || undefined,
    notes: row.notes || undefined,
  }));
}

export async function createExpense(input: {
  title: string;
  category: string;
  amount: number;
  projectId: string;
  notes?: string;
  submittedById: string;
}): Promise<Expense> {
  const id = `exp-${Date.now()}`;
  const { error } = await getSupabaseServer().from('expenses').insert({
    id, title: input.title, category: input.category, amount: input.amount,
    project_id: input.projectId, submitted_by_id: input.submittedById, notes: input.notes,
  });
  if (error) throw error;
  const expense = (await listExpenses()).find(item => item.id === id);
  if (!expense) throw new Error('Expense was created but could not be loaded');
  return expense;
}

export async function updateExpenseStatus(id: string, status: Expense['status']): Promise<Expense | null> {
  const { error } = await getSupabaseServer().from('expenses').update({ status }).eq('id', id);
  if (error) throw error;
  return (await listExpenses()).find(expense => expense.id === id) || null;
}

export async function approveExpense(id: string): Promise<Expense | null> {
  const supabase = getSupabaseServer();
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('id, amount, status, project_id, projects(department, spent)')
    .eq('id', id)
    .maybeSingle();
  if (expenseError) throw expenseError;
  if (!expense) return null;
  if (expense.status !== 'Approved') {
    const amount = Number(expense.amount);
    const { error: statusError } = await supabase.from('expenses').update({ status: 'Approved' }).eq('id', id);
    if (statusError) throw statusError;
    const project = Array.isArray(expense.projects) ? expense.projects[0] : expense.projects;
    if (project) {
      const { error: projectError } = await supabase.from('projects')
        .update({ spent: Number(project.spent) + amount })
        .eq('id', expense.project_id);
      if (projectError) throw projectError;
      const { data: budget, error: budgetReadError } = await supabase.from('budgets')
        .select('id, spent, allocated').eq('department', project.department).maybeSingle();
      if (budgetReadError) throw budgetReadError;
      if (budget) {
        const nextSpent = Number(budget.spent) + amount;
        const { error: budgetError } = await supabase.from('budgets').update({
          spent: nextSpent,
          remaining: Math.max(0, Number(budget.allocated) - nextSpent),
        }).eq('id', budget.id);
        if (budgetError) throw budgetError;
      }
    }
  }
  return (await listExpenses()).find(item => item.id === id) || null;
}

export async function rejectExpense(id: string): Promise<Expense | null> {
  const supabase = getSupabaseServer();
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('id, amount, status, project_id, projects(department, spent)')
    .eq('id', id)
    .maybeSingle();
  if (expenseError) throw expenseError;
  if (!expense) return null;
  if (expense.status === 'Approved') {
    const amount = Number(expense.amount);
    const project = Array.isArray(expense.projects) ? expense.projects[0] : expense.projects;
    if (project) {
      const nextProjectSpent = Math.max(0, Number(project.spent) - amount);
      const { error: projectError } = await supabase.from('projects')
        .update({ spent: nextProjectSpent }).eq('id', expense.project_id);
      if (projectError) throw projectError;
      const { data: budget, error: budgetReadError } = await supabase.from('budgets')
        .select('id, spent, allocated').eq('department', project.department).maybeSingle();
      if (budgetReadError) throw budgetReadError;
      if (budget) {
        const nextSpent = Math.max(0, Number(budget.spent) - amount);
        const { error: budgetError } = await supabase.from('budgets').update({
          spent: nextSpent,
          remaining: Math.max(0, Number(budget.allocated) - nextSpent),
        }).eq('id', budget.id);
        if (budgetError) throw budgetError;
      }
    }
  }
  const { error: statusError } = await supabase.from('expenses').update({ status: 'Rejected' }).eq('id', id);
  if (statusError) throw statusError;
  return (await listExpenses()).find(item => item.id === id) || null;
}

export async function listBudgets(): Promise<BudgetCategory[]> {
  const { data, error } = await getSupabaseServer().from('budgets').select('*').order('department');
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id,
    department: row.department,
    allocated: Number(row.allocated),
    spent: Number(row.spent),
    remaining: Number(row.remaining),
    projectCount: Number(row.project_count),
  }));
}

export async function updateBudget(id: string, allocated: number): Promise<BudgetCategory | null> {
  const supabase = getSupabaseServer();
  const { data: current, error: readError } = await supabase.from('budgets').select('spent').eq('id', id).maybeSingle();
  if (readError) throw readError;
  if (!current) return null;
  const { error } = await supabase.from('budgets')
    .update({ allocated, remaining: Math.max(0, allocated - Number(current.spent)) })
    .eq('id', id);
  if (error) throw error;
  return (await listBudgets()).find(budget => budget.id === id) || null;
}

export async function listTeam(): Promise<TeamMember[]> {
  const teams = await getTeams();
  return [...teams.values()];
}

export async function createTeamMember(input: {
  name: string;
  email: string;
  role: TeamMember['role'];
  department: string;
}): Promise<TeamMember> {
  const id = `user-${Date.now()}`;
  const initials = input.name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  const { error } = await getSupabaseServer().from('team_members').insert({
    id, name: input.name, email: input.email, initials, role: input.role,
    department: input.department, active_projects: 0, status: 'Active',
  });
  if (error) throw error;
  const team = await listTeam();
  const member = team.find(item => item.id === id);
  if (!member) throw new Error('Team member was created but could not be loaded');
  return member;
}

export async function listNotifications(): Promise<NotificationItem[]> {
  const { data, error } = await getSupabaseServer().from('notifications').select('*').order('id');
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id, title: row.title, message: row.message, type: row.type,
    timestamp: row.timestamp, read: Boolean(row.read),
  }));
}

export async function createNotification(input: {
  title: string;
  message: string;
  type: NotificationItem['type'];
}): Promise<NotificationItem> {
  const notification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title,
    message: input.message,
    type: input.type,
    timestamp: 'Just now',
    read: false,
  };
  const { error } = await getSupabaseServer().from('notifications').insert(notification);
  if (error) throw error;
  return notification;
}

export async function markAllNotificationsRead(): Promise<void> {
  const { error } = await getSupabaseServer().from('notifications').update({ read: true }).eq('read', false);
  if (error) throw error;
}

export async function markNotificationRead(id: string): Promise<NotificationItem | null> {
  const { error } = await getSupabaseServer().from('notifications').update({ read: true }).eq('id', id);
  if (error) throw error;
  return (await listNotifications()).find(notification => notification.id === id) || null;
}

export async function listIssues(): Promise<WorkspaceIssue[]> {
  const { data, error } = await getSupabaseServer().from('issues').select('*').order('id');
  if (error) throw error;
  return (data || []).map(row => ({
    id: row.id, title: row.title, description: row.description, severity: row.severity,
    category: row.category, projectId: row.project_id || undefined, date: row.date,
  }));
}

export async function resolveIssue(id: string): Promise<void> {
  const { error } = await getSupabaseServer().from('issues').delete().eq('id', id);
  if (error) throw error;
}
