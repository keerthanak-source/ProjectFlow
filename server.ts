import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  teamMembers,
  initialProjects,
  initialTasks,
  initialExpenses,
  initialBudgets,
  initialActivities,
  initialNotifications,
  initialIssues,
  currentUser,
} from './src/data/mockData';
import {
  Project,
  Task,
  Expense,
  BudgetCategory,
  TeamMember,
  NotificationItem,
  WorkspaceIssue,
} from './src/types';

// Initialize In-Memory Data Store (Backing API persistence)
let projects: Project[] = [...initialProjects];
let tasks: Task[] = [...initialTasks];
let expenses: Expense[] = [...initialExpenses];
let budgets: BudgetCategory[] = [...initialBudgets];
let team: TeamMember[] = [...teamMembers];
let notifications: NotificationItem[] = [...initialNotifications];
let issues: WorkspaceIssue[] = [...initialIssues];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize server-side Gemini AI client safely
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  // ==========================================
  // REST API ENDPOINTS
  // ==========================================

  // 1. Health & Server Status
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      aiConfigured: !!process.env.GEMINI_API_KEY,
    });
  });

  // 2. Projects API
  app.get('/api/projects', (req, res) => {
    res.json({ success: true, data: projects });
  });

  app.get('/api/projects/:id', (req, res) => {
    const project = projects.find(p => p.id === req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    res.json({ success: true, data: project });
  });

  app.post('/api/projects', (req, res) => {
    const { name, code, description, department, budget, startDate, endDate, leadId } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, error: 'Name and code are required' });
    }

    const lead = team.find(t => t.id === leadId) || team[0];
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name,
      code,
      description: description || '',
      department: department || 'Engineering',
      lead,
      members: [lead, currentUser],
      status: 'Active',
      progress: 0,
      budget: Number(budget) || 50000,
      spent: 0,
      startDate: startDate || new Date().toISOString().split('T')[0],
      endDate: endDate || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      activeTasksCount: 0,
      completedTasksCount: 0,
    };

    projects.unshift(newProject);

    // Sync budget stats
    const b = budgets.find(bg => bg.department === newProject.department);
    if (b) {
      b.allocated += newProject.budget;
      b.remaining += newProject.budget;
      b.projectCount += 1;
    }

    res.status(201).json({ success: true, data: newProject });
  });

  app.put('/api/projects/:id', (req, res) => {
    const index = projects.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    projects[index] = { ...projects[index], ...req.body };
    res.json({ success: true, data: projects[index] });
  });

  app.delete('/api/projects/:id', (req, res) => {
    const id = req.params.id;
    projects = projects.filter(p => p.id !== id);
    tasks = tasks.filter(t => t.projectId !== id);
    expenses = expenses.filter(e => e.projectId !== id);
    res.json({ success: true, message: 'Project and associated items deleted' });
  });

  // 3. Tasks API
  app.get('/api/tasks', (req, res) => {
    const { projectId } = req.query;
    if (projectId) {
      return res.json({ success: true, data: tasks.filter(t => t.projectId === projectId) });
    }
    res.json({ success: true, data: tasks });
  });

  app.post('/api/tasks', (req, res) => {
    const { title, description, projectId, priority, dueDate, assigneeId, estimatedHours } = req.body;
    if (!title || !projectId) {
      return res.status(400).json({ success: false, error: 'Title and projectId are required' });
    }

    const proj = projects.find(p => p.id === projectId);
    const assignee = team.find(t => t.id === assigneeId) || currentUser;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      description: description || '',
      projectId,
      projectName: proj ? proj.name : 'General Project',
      assignee,
      priority: priority || 'Medium',
      status: 'To Do',
      dueDate: dueDate || 'Next Week',
      progress: 0,
      estimatedHours: Number(estimatedHours) || 8,
      loggedHours: 0,
    };

    tasks.unshift(newTask);

    if (proj) {
      proj.activeTasksCount += 1;
    }

    res.status(201).json({ success: true, data: newTask });
  });

  app.put('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const oldStatus = tasks[index].status;
    tasks[index] = { ...tasks[index], ...req.body };
    const newStatus = tasks[index].status;

    // Handle project task count sync
    const proj = projects.find(p => p.id === tasks[index].projectId);
    if (proj && oldStatus !== newStatus) {
      if (newStatus === 'Done') {
        proj.activeTasksCount = Math.max(0, proj.activeTasksCount - 1);
        proj.completedTasksCount += 1;
        tasks[index].progress = 100;
      } else if (oldStatus === 'Done') {
        proj.activeTasksCount += 1;
        proj.completedTasksCount = Math.max(0, proj.completedTasksCount - 1);
      }
    }

    res.json({ success: true, data: tasks[index] });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const t = tasks.find(item => item.id === req.params.id);
    if (t) {
      const proj = projects.find(p => p.id === t.projectId);
      if (proj) {
        if (t.status === 'Done') {
          proj.completedTasksCount = Math.max(0, proj.completedTasksCount - 1);
        } else {
          proj.activeTasksCount = Math.max(0, proj.activeTasksCount - 1);
        }
      }
    }
    tasks = tasks.filter(item => item.id !== req.params.id);
    res.json({ success: true, message: 'Task deleted' });
  });

  // 4. Expenses API
  app.get('/api/expenses', (req, res) => {
    const { status, category } = req.query;
    let filtered = expenses;
    if (status) {
      filtered = filtered.filter(e => e.status === status);
    }
    if (category) {
      filtered = filtered.filter(e => e.category === category);
    }
    res.json({ success: true, data: filtered });
  });

  app.post('/api/expenses', (req, res) => {
    const { title, category, amount, projectId, notes } = req.body;
    if (!title || !amount) {
      return res.status(400).json({ success: false, error: 'Title and amount required' });
    }

    const proj = projects.find(p => p.id === projectId) || projects[0];

    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      title,
      category: category || 'Software',
      amount: Number(amount),
      projectId: proj.id,
      projectName: proj.name,
      submittedBy: currentUser,
      submittedDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'Pending',
      notes,
    };

    expenses.unshift(newExpense);

    notifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'New Expense Claim',
      message: `${currentUser.name} submitted "${title}" for $${Number(amount).toLocaleString()}`,
      type: 'approval',
      timestamp: 'Just now',
      read: false,
    });

    res.status(201).json({ success: true, data: newExpense });
  });

  app.put('/api/expenses/:id/approve', (req, res) => {
    const exp = expenses.find(e => e.id === req.params.id);
    if (!exp) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }

    exp.status = 'Approved';

    // Update project spent
    const proj = projects.find(p => p.id === exp.projectId);
    if (proj) {
      proj.spent += exp.amount;
      const deptBudget = budgets.find(b => b.department === proj.department);
      if (deptBudget) {
        deptBudget.spent += exp.amount;
        deptBudget.remaining = Math.max(0, deptBudget.allocated - deptBudget.spent);
      }
    }

    res.json({ success: true, data: exp });
  });

  app.put('/api/expenses/:id/reject', (req, res) => {
    const exp = expenses.find(e => e.id === req.params.id);
    if (!exp) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }

    exp.status = 'Rejected';
    res.json({ success: true, data: exp });
  });

  // 5. Budgets API
  app.get('/api/budgets', (req, res) => {
    res.json({ success: true, data: budgets });
  });

  app.put('/api/budgets/:id', (req, res) => {
    const b = budgets.find(item => item.id === req.params.id);
    if (!b) {
      return res.status(404).json({ success: false, error: 'Budget category not found' });
    }
    const { allocated } = req.body;
    if (allocated !== undefined) {
      b.allocated = Number(allocated);
      b.remaining = Math.max(0, b.allocated - b.spent);
    }
    res.json({ success: true, data: b });
  });

  // 6. Team API
  app.get('/api/team', (req, res) => {
    res.json({ success: true, data: team });
  });

  app.post('/api/team', (req, res) => {
    const { name, email, role, department } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required' });
    }

    const nameParts = name.trim().split(' ');
    const initials = nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();

    const newMember: TeamMember = {
      id: `user-${Date.now()}`,
      name,
      email,
      initials,
      role: role || 'Member',
      department: department || 'Engineering',
      activeProjects: 0,
      status: 'Active',
    };

    team.push(newMember);
    res.status(201).json({ success: true, data: newMember });
  });

  // 7. Notifications API
  app.get('/api/notifications', (req, res) => {
    res.json({ success: true, data: notifications });
  });

  app.put('/api/notifications/read-all', (req, res) => {
    notifications = notifications.map(n => ({ ...n, read: true }));
    res.json({ success: true, message: 'All notifications marked as read' });
  });

  app.put('/api/notifications/:id/read', (req, res) => {
    const n = notifications.find(item => item.id === req.params.id);
    if (n) {
      n.read = true;
    }
    res.json({ success: true, data: n });
  });

  // 8. Issues API
  app.get('/api/issues', (req, res) => {
    res.json({ success: true, data: issues });
  });

  app.put('/api/issues/:id/resolve', (req, res) => {
    issues = issues.filter(i => i.id !== req.params.id);
    res.json({ success: true, message: 'Issue resolved' });
  });

  // 9. Analytics Summary API
  app.get('/api/analytics', (req, res) => {
    const totalAllocated = budgets.reduce((sum, b) => sum + b.allocated, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const activeProjectsCount = projects.filter(p => p.status === 'Active').length;
    const pendingExpensesCount = expenses.filter(e => e.status === 'Pending').length;
    const pendingExpensesAmount = expenses
      .filter(e => e.status === 'Pending')
      .reduce((sum, e) => sum + e.amount, 0);

    res.json({
      success: true,
      data: {
        totalAllocated,
        totalSpent,
        utilizationRate: totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0,
        activeProjectsCount,
        pendingExpensesCount,
        pendingExpensesAmount,
        openIssuesCount: issues.length,
        teamCount: team.length,
      },
    });
  });

  // 10. AI Server-Side Project Health Analysis (Gemini 2.5 Flash)
  app.post('/api/ai/analyze-project', async (req, res) => {
    try {
      const { projectId } = req.body;
      const proj = projects.find(p => p.id === projectId) || projects[0];
      const projTasks = tasks.filter(t => t.projectId === proj.id);
      const projExpenses = expenses.filter(e => e.projectId === proj.id);

      if (!ai) {
        return res.json({
          success: true,
          analysis: {
            healthScore: 88,
            status: 'Healthy',
            riskSummary: `Project "${proj.name}" is operating normally with $${proj.spent.toLocaleString()} spent out of $${proj.budget.toLocaleString()} budget (${Math.round((proj.spent / proj.budget) * 100)}%).`,
            recommendations: [
              'Continue monitoring upcoming milestone deliverables.',
              'Ensure all high-priority task reviews are completed on schedule.',
            ],
          },
        });
      }

      const prompt = `Analyze this enterprise project and provide a JSON summary:
Project Name: ${proj.name}
Department: ${proj.department}
Budget: $${proj.budget} | Spent: $${proj.spent}
Progress: ${proj.progress}%
Active Tasks: ${projTasks.length}
Expenses Submitted: ${projExpenses.length}

Format response as strict valid JSON:
{
  "healthScore": 85,
  "status": "Healthy" | "At Risk" | "Critical",
  "riskSummary": "1-2 sentence assessment",
  "recommendations": ["rec1", "rec2"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const responseText = response.text || '';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return res.json({ success: true, analysis: parsed });
      }

      return res.json({
        success: true,
        analysis: {
          healthScore: 82,
          status: 'Healthy',
          riskSummary: responseText || 'Project metrics within expected operational parameters.',
          recommendations: ['Review resource allocation for Q3 milestones.'],
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || 'Failed to analyze project' });
    }
  });

  // ==========================================
  // VITE MIDDLEWARE & STATIC SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
