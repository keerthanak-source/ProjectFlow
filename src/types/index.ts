export type NavigationTab =
  | 'dashboard'
  | 'projects'
  | 'tasks'
  | 'kanban'
  | 'expenses'
  | 'expense-approvals'
  | 'budgets'
  | 'team'
  | 'roles'
  | 'reports'
  | 'notifications'
  | 'settings';

export type ProjectStatus = 'Active' | 'Planning' | 'On Hold' | 'Completed';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type ExpenseStatus = 'Pending' | 'Approved' | 'Rejected';
export type UserRole = 'Admin' | 'Project Lead' | 'Senior Engineer' | 'Product Designer' | 'Financial Analyst' | 'Member';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  initials: string;
  role: UserRole;
  department: string;
  activeProjects: number;
  status: 'Active' | 'Away' | 'Offline';
}

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
  department: string;
  lead: TeamMember;
  members: TeamMember[];
  status: ProjectStatus;
  progress: number; // 0 to 100
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  activeTasksCount: number;
  completedTasksCount: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName: string;
  assignee: TeamMember;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  progress: number; // 0 to 100
  estimatedHours: number;
  loggedHours: number;
}

export interface Expense {
  id: string;
  title: string;
  category: 'Software' | 'Hardware' | 'Travel' | 'Design Sprint' | 'Marketing' | 'Consulting';
  amount: number;
  projectId: string;
  projectName: string;
  submittedBy: TeamMember;
  submittedDate: string;
  status: ExpenseStatus;
  receiptUrl?: string;
  notes?: string;
}

export interface BudgetCategory {
  id: string;
  department: string;
  allocated: number;
  spent: number;
  remaining: number;
  projectCount: number;
}

export interface ActivityItem {
  id: string;
  user: TeamMember;
  action: 'approved_expense' | 'completed_task' | 'created_project' | 'updated_budget' | 'added_member';
  details: string;
  timestamp: string;
  projectId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'approval' | 'deadline' | 'mention' | 'system';
  timestamp: string;
  read: boolean;
}

export interface WorkspaceIssue {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  category: 'Budget' | 'Deadline' | 'Approval' | 'Member';
  projectId?: string;
  date: string;
}
