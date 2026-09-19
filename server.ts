import { config as loadEnv } from 'dotenv';
import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';

import {
  isSupabaseConfigured,
  getSupabaseServer,
} from './src/services/supabaseServer';

import * as supabaseRepository from './src/services/supabaseRepository';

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

loadEnv({ path: '.env.local' });
loadEnv({ path: 'supabase/.env.local', override: false });

// ============================================================
// IN-MEMORY DATA STORE
// ============================================================

let projects: Project[] = [...initialProjects];
let tasks: Task[] = [...initialTasks];
let expenses: Expense[] = [...initialExpenses];
let budgets: BudgetCategory[] = [...initialBudgets];
let team: TeamMember[] = [...teamMembers];
let notifications: NotificationItem[] = [...initialNotifications];
let issues: WorkspaceIssue[] = [...initialIssues];

// ============================================================
// PORT HELPERS
// ============================================================

async function isPortFree(port: number, host: string): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();

    server.unref();

    server.on('error', () => {
      resolve(false);
    });

    server.listen(port, host, () => {
      server.close(() => {
        resolve(true);
      });
    });
  });
}

async function findFreePort(
  startPort: number,
  maxAttempts = 20
): Promise<number> {
  for (
    let port = startPort;
    port < startPort + maxAttempts;
    port += 1
  ) {
    const ipv6Free = await isPortFree(port, '::');

    if (ipv6Free) {
      return port;
    }
  }

  throw new Error(
    `Unable to find a free port between ${startPort} and ${
      startPort + maxAttempts - 1
    }`
  );
}

// ============================================================
// SERVER
// ============================================================

async function startServer() {
  process.env.NODE_ENV =
    process.env.NODE_ENV ||
    (process.env.npm_lifecycle_event === 'start'
      ? 'production'
      : 'development');

  const app = express();

  const requestedPort = Number(process.env.PORT || 3001);

  const BIND_HOST = '127.0.0.1';

  const PORT = await findFreePort(requestedPort);

  // ============================================================
  // SUPABASE SEED
  // ============================================================

  if (isSupabaseConfigured()) {
    try {
      await supabaseRepository.seedIfEmpty();
      console.log('Supabase seed check completed.');
    } catch (error) {
      console.error('Supabase seed check failed:', error);
    }
  }

  app.use(express.json());

  // ============================================================
  // AUTHENTICATION & ROLE-BASED AUTHORIZATION
  // ============================================================

  type AuthRole =
    | 'Admin'
    | 'Project Lead'
    | 'Senior Engineer'
    | 'Financial Analyst'
    | 'Product Designer';

  type AuthContext = {
    userId: string;
    email: string;
    teamMemberId: string;
    name: string;
    role: AuthRole;
    department: string;
  };

  type AuthenticatedRequest = Request & {
    auth?: AuthContext;
  };

  const allowedRoles: AuthRole[] = [
    'Admin',
    'Project Lead',
    'Senior Engineer',
    'Financial Analyst',
    'Product Designer',
  ];

  const normalizeRole = (role: unknown): AuthRole => {
    const value = String(role || '').trim();

    if (allowedRoles.includes(value as AuthRole)) {
      return value as AuthRole;
    }

    return 'Product Designer';
  };

  const normalizeEmail = (email: unknown): string => {
    return String(email || '')
      .trim()
      .toLowerCase();
  };

  const normalizeStatus = (status: unknown): string => {
    return String(status || '')
      .trim()
      .toLowerCase();
  };

  const getBearerToken = (req: Request): string | null => {
    const header = req.header('authorization');

    if (!header) {
      return null;
    }

    const parts = header.trim().split(/\s+/);

    if (parts.length !== 2) {
      return null;
    }

    const scheme = parts[0];
    const token = parts[1];

    if (scheme.toLowerCase() !== 'bearer' || !token) {
      return null;
    }

    return token.trim();
  };

  // ============================================================
  // BUILD AUTH CONTEXT
  // ============================================================

  const buildAuthContext = async (
    accessToken: string
  ): Promise<AuthContext | null> => {
    // Always obtain a fresh privileged server client here.
    // Never reuse the login client, because it may carry the
    // authenticated user's JWT in its Authorization header.
    const supabase = getSupabaseServer();

    // ----------------------------------------------------------
    // STEP 1: Validate Supabase access token
    // ----------------------------------------------------------

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError) {
      console.error(
        'Supabase auth.getUser error:',
        authError.message
      );

      return null;
    }

    if (!authData?.user) {
      console.error('Supabase did not return a user.');

      return null;
    }

    const userEmail = normalizeEmail(authData.user.email);

    if (!userEmail) {
      console.error('Authenticated Supabase user has no email.');

      return null;
    }

    // ----------------------------------------------------------
    // STEP 2: Find matching team member
    // ----------------------------------------------------------

    console.log(
      `Looking up team member for authenticated email: ${userEmail}`
    );

    const {
      data: members,
      error: memberError,
    } = await supabase
      .from('team_members')
      .select(
        'id, name, email, role, department, status'
      )
      .ilike('email', userEmail)
      .limit(10);

    if (memberError) {
      console.error(
        'team_members lookup error:',
        memberError.message
      );

      throw memberError;
    }

    console.log(
      `team_members records found: ${members?.length || 0}`
    );

    if (!members || members.length === 0) {
      console.error(
        `No team_members record found for ${userEmail}`
      );

      return null;
    }

    // ----------------------------------------------------------
    // STEP 3: Find ACTIVE matching record
    // ----------------------------------------------------------

    const member = members.find(
      item =>
        normalizeEmail(item.email) === userEmail &&
        normalizeStatus(item.status) === 'active'
    );

    if (!member) {
      console.error(
        `No ACTIVE team_members record found for ${userEmail}`
      );

      console.error(
        'Matching records:',
        members.map(item => ({
          id: item.id,
          email: item.email,
          status: item.status,
          role: item.role,
        }))
      );

      return null;
    }

    // ----------------------------------------------------------
    // STEP 4: Build application authentication context
    // ----------------------------------------------------------

    const authContext: AuthContext = {
      userId: authData.user.id,
      email: userEmail,
      teamMemberId: String(member.id),
      name: String(member.name || authData.user.user_metadata?.full_name || userEmail),
      role: normalizeRole(member.role),
      department: String(member.department || 'Engineering'),
    };

    console.log(
      `Authenticated user: ${authContext.email} (${authContext.role})`
    );

    return authContext;
  };

  // ============================================================
  // REQUIRE AUTH
  // ============================================================

  const requireAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Authentication requires Supabase configuration',
      });
    }

    const token = getBearerToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        error:
          'Authentication required. Use Authorization: Bearer <access_token>',
      });
    }

    try {
      const auth = await buildAuthContext(token);

      if (!auth) {
        return res.status(401).json({
          success: false,
          error: 'Invalid, expired, or inactive account',
        });
      }

      req.auth = auth;

      next();
    } catch (error: any) {
      console.error('Authentication middleware error:', error);

      return res.status(401).json({
        success: false,
        error:
          error?.message ||
          'Unable to validate authentication',
      });
    }
  };

  // ============================================================
  // REQUIRE ROLE
  // ============================================================

  const requireRoles = (...roles: AuthRole[]) => {
    return (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      if (!req.auth) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required',
        });
      }

      if (!roles.includes(req.auth.role)) {
        return res.status(403).json({
          success: false,
          error: `Access denied. Required role: ${roles.join(
            ' or '
          )}`,
        });
      }

      next();
    };
  };

  // ============================================================
  // SIGNUP
  // ============================================================

  app.post('/api/auth/signup', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Supabase is not configured',
      });
    }

    const {
      fullName,
      email,
      password,
      role = 'Product Designer',
      department = 'Engineering',
    } = req.body || {};

    const normalizedEmail = normalizeEmail(email);

    const normalizedName =
      typeof fullName === 'string'
        ? fullName.trim()
        : '';

    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        error:
          'fullName, email, and password are required',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 8 characters',
      });
    }

    const selectedRole: AuthRole = allowedRoles.includes(
      role as AuthRole
    )
      ? (role as AuthRole)
      : 'Product Designer';

    const normalizedDepartment =
      typeof department === 'string' &&
      department.trim()
        ? department.trim()
        : 'Engineering';

    try {
      const supabase = getSupabaseServer();

      // --------------------------------------------------------
      // Check existing team member
      // --------------------------------------------------------

      const {
        data: existingMembers,
        error: existingMemberError,
      } = await supabase
        .from('team_members')
        .select(
          'id, name, email, role, department, status'
        )
        .ilike('email', normalizedEmail)
        .limit(10);

      if (existingMemberError) {
        throw existingMemberError;
      }

      const existingMember =
        existingMembers?.[0] || null;

      // --------------------------------------------------------
      // Create Supabase Auth user
      // --------------------------------------------------------

      const {
        data: created,
        error: createError,
      } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password: String(password),
        email_confirm: true,
        user_metadata: {
          full_name: normalizedName,
          role: selectedRole,
          department: normalizedDepartment,
        },
      });

      if (createError) {
        return res.status(400).json({
          success: false,
          error: createError.message,
        });
      }

      if (!created?.user) {
        return res.status(500).json({
          success: false,
          error:
            'Supabase did not return the created user',
        });
      }

      // --------------------------------------------------------
      // Create/update team member
      // --------------------------------------------------------

      if (existingMember) {
        const {
          error: updateError,
        } = await supabase
          .from('team_members')
          .update({
            name: normalizedName,
            role: selectedRole,
            department: normalizedDepartment,
            status: 'Active',
          })
          .eq('id', existingMember.id);

        if (updateError) {
          await supabase.auth.admin.deleteUser(
            created.user.id
          );

          throw updateError;
        }
      } else {
        const initials = normalizedName
          .split(/\s+/)
          .filter(Boolean)
          .map((part: string) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();

        const {
          error: memberInsertError,
        } = await supabase
          .from('team_members')
          .insert({
            id: `user-${Date.now()}`,
            name: normalizedName,
            email: normalizedEmail,
            initials: initials || 'U',
            role: selectedRole,
            department: normalizedDepartment,
            active_projects: 0,
            status: 'Active',
          });

        if (memberInsertError) {
          await supabase.auth.admin.deleteUser(
            created.user.id
          );

          throw memberInsertError;
        }
      }

      return res.status(201).json({
        success: true,
        message:
          'Account created successfully. You can now log in.',
        user: {
          id: created.user.id,
          email: normalizedEmail,
          fullName: normalizedName,
          role: selectedRole,
          department: normalizedDepartment,
        },
      });
    } catch (error: any) {
      console.error('Signup error:', error);

      return res.status(500).json({
        success: false,
        error:
          error?.message ||
          'Failed to create account',
      });
    }
  });

  // ============================================================
  // LOGIN
  // ============================================================

  app.post('/api/auth/login', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Supabase is not configured',
      });
    }

    const email = normalizeEmail(req.body?.email);

    const password =
      typeof req.body?.password === 'string'
        ? req.body.password
        : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'email and password are required',
      });
    }

    try {
      console.log(`Login attempt for: ${email}`);

      // --------------------------------------------------------
      // Authenticate against Supabase Auth using a dedicated
      // client. This is important because getSupabaseServer()
      // is the privileged database client. Calling
      // signInWithPassword() on that shared client can attach
      // the user's JWT to its Authorization header. Subsequent
      // team_members queries can then run under the user's RLS
      // context instead of the server's privileged context.
      // --------------------------------------------------------

      const supabaseUrl =
        process.env.SUPABASE_URL || '';

      const supabaseAuthKey =
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        process.env.SUPABASE_SECRET_KEY ||
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        '';

      if (!supabaseUrl || !supabaseAuthKey) {
        return res.status(503).json({
          success: false,
          error: 'Supabase authentication configuration is missing',
        });
      }

      const authClient = createClient(
        supabaseUrl,
        supabaseAuthKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        }
      );

      const {
        data,
        error,
      } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error(
          'Supabase login error:',
          error.message
        );

        return res.status(401).json({
          success: false,
          error: error.message,
        });
      }

      if (!data?.session || !data?.user) {
        return res.status(401).json({
          success: false,
          error:
            'Supabase login did not return a valid session',
        });
      }

      // --------------------------------------------------------
      // Build application user context
      // --------------------------------------------------------

      const auth = await buildAuthContext(
        data.session.access_token
      );

      if (!auth) {
        console.error(
          `Authenticated Supabase user has no active team member: ${email}`
        );

        return res.status(403).json({
          success: false,
          error:
            'Your account is not active or has no matching team member record',
        });
      }

      console.log(
        `Login successful: ${auth.email} / ${auth.role}`
      );

      return res.json({
        success: true,
        message: 'Login successful',

        accessToken:
          data.session.access_token,

        refreshToken:
          data.session.refresh_token,

        expiresAt:
          data.session.expires_at,

        user: auth,
      });
    } catch (error: any) {
      console.error('Login exception:', error);

      return res.status(500).json({
        success: false,
        error:
          error?.message ||
          'Login failed',
      });
    }
  });

  // ============================================================
  // CURRENT USER
  // ============================================================

  app.get(
    '/api/auth/me',
    requireAuth,
    (
      req: AuthenticatedRequest,
      res: Response
    ) => {
      return res.json({
        success: true,
        user: req.auth,
      });
    }
  );

  // ============================================================
  // LOGOUT
  // ============================================================

  app.post(
    '/api/auth/logout',
    requireAuth,
    async (
      req: AuthenticatedRequest,
      res: Response
    ) => {
      return res.json({
        success: true,
        message: 'Logout successful',
      });
    }
  );

  // ============================================================
  // GEMINI AI
  // ============================================================

  let ai: GoogleGenAI | null = null;

  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  // ============================================================
  // HEALTH
  // ============================================================

  app.get('/api/health', async (req, res) => {
    let supabaseStatus:
      | 'connected'
      | 'not_configured'
      | 'schema_missing'
      | 'error' = 'not_configured';

    if (isSupabaseConfigured()) {
      try {
        const { error } =
          await getSupabaseServer()
            .from('team_members')
            .select('id', {
              head: true,
              count: 'exact',
            });

        supabaseStatus = error
          ? 'schema_missing'
          : 'connected';
      } catch {
        supabaseStatus = 'error';
      }
    }

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      aiConfigured:
        !!process.env.GEMINI_API_KEY,
      supabaseConfigured:
        isSupabaseConfigured(),
      supabaseStatus,
    });
  });

  // ============================================================
  // AUTHENTICATION REQUIRED FOR APPLICATION APIs
  // ============================================================

  app.use('/api', requireAuth);

  // ============================================================
  // PROJECTS
  // ============================================================

  app.get('/api/projects', async (req, res) => {
    if (isSupabaseConfigured()) {
      try {
        return res.json({
          success: true,
          data:
            await supabaseRepository.listProjects(),
        });
      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to load projects',
        });
      }
    }

    res.json({
      success: true,
      data: projects,
    });
  });

  app.get(
    '/api/projects/:id',
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const project =
            await supabaseRepository.getProject(
              req.params.id
            );

          if (!project) {
            return res.status(404).json({
              success: false,
              error: 'Project not found',
            });
          }

          return res.json({
            success: true,
            data: project,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to load project',
          });
        }
      }

      const project = projects.find(
        p => p.id === req.params.id
      );

      if (!project) {
        return res.status(404).json({
          success: false,
          error: 'Project not found',
        });
      }

      res.json({
        success: true,
        data: project,
      });
    }
  );

  app.post(
    '/api/projects',
    requireRoles('Admin', 'Project Lead'),
    async (req, res) => {
      const {
        name,
        code,
        description,
        department,
        budget,
        startDate,
        endDate,
        leadId,
      } = req.body;

      if (!name || !code) {
        return res.status(400).json({
          success: false,
          error: 'Name and code are required',
        });
      }

      if (isSupabaseConfigured()) {
        try {
          const project =
            await supabaseRepository.createProject({
              name,
              code,
              description:
                description || '',
              department:
                department ||
                'Engineering',
              budget:
                Number(budget) || 50000,
              startDate:
                startDate ||
                new Date()
                  .toISOString()
                  .split('T')[0],
              endDate:
                endDate ||
                new Date(
                  Date.now() +
                    90 *
                      86400000
                )
                  .toISOString()
                  .split('T')[0],
              leadId:
                leadId ||
                team[0]?.id,
            });

          return res.status(201).json({
            success: true,
            data: project,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to create project',
          });
        }
      }

      const lead =
        team.find(
          t => t.id === leadId
        ) || team[0];

      const newProject: Project = {
        id: `proj-${Date.now()}`,
        name,
        code,
        description:
          description || '',
        department:
          department ||
          'Engineering',
        lead,
        members: [
          lead,
          currentUser,
        ],
        status: 'Active',
        progress: 0,
        budget:
          Number(budget) || 50000,
        spent: 0,
        startDate:
          startDate ||
          new Date()
            .toISOString()
            .split('T')[0],
        endDate:
          endDate ||
          new Date(
            Date.now() +
              90 *
                86400000
          )
            .toISOString()
            .split('T')[0],
        activeTasksCount: 0,
        completedTasksCount: 0,
      };

      projects.unshift(newProject);

      const b = budgets.find(
        bg =>
          bg.department ===
          newProject.department
      );

      if (b) {
        b.allocated +=
          newProject.budget;

        b.remaining +=
          newProject.budget;

        b.projectCount += 1;
      }

      res.status(201).json({
        success: true,
        data: newProject,
      });
    }
  );

  app.put(
    '/api/projects/:id',
    requireRoles('Admin', 'Project Lead'),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const project =
            await supabaseRepository.updateProject(
              req.params.id,
              req.body
            );

          if (!project) {
            return res.status(404).json({
              success: false,
              error: 'Project not found',
            });
          }

          return res.json({
            success: true,
            data: project,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to update project',
          });
        }
      }

      const index =
        projects.findIndex(
          p =>
            p.id ===
            req.params.id
        );

      if (index === -1) {
        return res.status(404).json({
          success: false,
          error: 'Project not found',
        });
      }

      projects[index] = {
        ...projects[index],
        ...req.body,
      };

      res.json({
        success: true,
        data: projects[index],
      });
    }
  );

  app.delete(
    '/api/projects/:id',
    requireRoles('Admin', 'Project Lead'),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          await supabaseRepository.deleteProject(
            req.params.id
          );

          return res.json({
            success: true,
            message:
              'Project and associated items deleted',
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to delete project',
          });
        }
      }

      const id = req.params.id;

      projects =
        projects.filter(
          p => p.id !== id
        );

      tasks =
        tasks.filter(
          t => t.projectId !== id
        );

      expenses =
        expenses.filter(
          e => e.projectId !== id
        );

      res.json({
        success: true,
        message:
          'Project and associated items deleted',
      });
    }
  );

  // ============================================================
  // TASKS
  // ============================================================

  app.get('/api/tasks', async (req, res) => {
    if (isSupabaseConfigured()) {
      try {
        const projectId =
          typeof req.query.projectId ===
          'string'
            ? req.query.projectId
            : undefined;

        return res.json({
          success: true,
          data:
            await supabaseRepository.listTasks(
              projectId
            ),
        });
      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to load tasks',
        });
      }
    }

    const { projectId } =
      req.query;

    if (projectId) {
      return res.json({
        success: true,
        data: tasks.filter(
          t =>
            t.projectId ===
            projectId
        ),
      });
    }

    res.json({
      success: true,
      data: tasks,
    });
  });

  app.post(
    '/api/tasks',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer',
      'Product Designer'
    ),
    async (req, res) => {
      const {
        title,
        description,
        projectId,
        priority,
        dueDate,
        assigneeId,
        estimatedHours,
      } = req.body;

      if (!title || !projectId) {
        return res.status(400).json({
          success: false,
          error:
            'Title and projectId are required',
        });
      }

      if (isSupabaseConfigured()) {
        try {
          const task =
            await supabaseRepository.createTask({
              title,
              description:
                description || '',
              projectId,
              assigneeId:
                assigneeId ||
                currentUser.id,
              priority:
                priority || 'Medium',
              status: 'To Do',
              dueDate:
                dueDate || 'Next Week',
              progress: 0,
              estimatedHours:
                Number(
                  estimatedHours
                ) || 8,
              loggedHours: 0,
            } as any);

          return res.status(201).json({
            success: true,
            data: task,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to create task',
          });
        }
      }

      const proj =
        projects.find(
          p =>
            p.id === projectId
        );

      const assignee =
        team.find(
          t =>
            t.id ===
            assigneeId
        ) || currentUser;

      const newTask: Task = {
        id: `task-${Date.now()}`,
        title,
        description:
          description || '',
        projectId,
        projectName:
          proj
            ? proj.name
            : 'General Project',
        assignee,
        priority:
          priority || 'Medium',
        status: 'To Do',
        dueDate:
          dueDate || 'Next Week',
        progress: 0,
        estimatedHours:
          Number(
            estimatedHours
          ) || 8,
        loggedHours: 0,
      };

      tasks.unshift(newTask);

      if (proj) {
        proj.activeTasksCount +=
          1;
      }

      res.status(201).json({
        success: true,
        data: newTask,
      });
    }
  );

  app.put(
    '/api/tasks/:id',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer',
      'Product Designer'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const task =
            await supabaseRepository.updateTask(
              req.params.id,
              req.body
            );

          if (!task) {
            return res.status(404).json({
              success: false,
              error: 'Task not found',
            });
          }

          return res.json({
            success: true,
            data: task,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to update task',
          });
        }
      }

      const index =
        tasks.findIndex(
          t =>
            t.id ===
            req.params.id
        );

      if (index === -1) {
        return res.status(404).json({
          success: false,
          error: 'Task not found',
        });
      }

      const oldStatus =
        tasks[index].status;

      tasks[index] = {
        ...tasks[index],
        ...req.body,
      };

      const newStatus =
        tasks[index].status;

      const proj =
        projects.find(
          p =>
            p.id ===
            tasks[index]
              .projectId
        );

      if (
        proj &&
        oldStatus !== newStatus
      ) {
        if (newStatus === 'Done') {
          proj.activeTasksCount =
            Math.max(
              0,
              proj.activeTasksCount -
                1
            );

          proj.completedTasksCount +=
            1;

          tasks[index].progress =
            100;
        } else if (
          oldStatus === 'Done'
        ) {
          proj.activeTasksCount +=
            1;

          proj.completedTasksCount =
            Math.max(
              0,
              proj.completedTasksCount -
                1
            );
        }
      }

      res.json({
        success: true,
        data: tasks[index],
      });
    }
  );

  app.delete(
    '/api/tasks/:id',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          await supabaseRepository.deleteTask(
            req.params.id
          );

          return res.json({
            success: true,
            message: 'Task deleted',
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to delete task',
          });
        }
      }

      const task =
        tasks.find(
          item =>
            item.id ===
            req.params.id
        );

      if (task) {
        const proj =
          projects.find(
            p =>
              p.id ===
              task.projectId
          );

        if (proj) {
          if (
            task.status ===
            'Done'
          ) {
            proj.completedTasksCount =
              Math.max(
                0,
                proj.completedTasksCount -
                  1
              );
          } else {
            proj.activeTasksCount =
              Math.max(
                0,
                proj.activeTasksCount -
                  1
              );
          }
        }
      }

      tasks =
        tasks.filter(
          item =>
            item.id !==
            req.params.id
        );

      res.json({
        success: true,
        message: 'Task deleted',
      });
    }
  );

  // ============================================================
  // EXPENSES
  // ============================================================

  app.get('/api/expenses', async (req, res) => {
    if (isSupabaseConfigured()) {
      try {
        const status =
          typeof req.query.status ===
          'string'
            ? req.query.status
            : undefined;

        const category =
          typeof req.query.category ===
          'string'
            ? req.query.category
            : undefined;

        return res.json({
          success: true,
          data:
            await supabaseRepository.listExpenses(
              status,
              category
            ),
        });
      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to load expenses',
        });
      }
    }

    const {
      status,
      category,
    } = req.query;

    let filtered = expenses;

    if (status) {
      filtered =
        filtered.filter(
          e =>
            e.status ===
            status
        );
    }

    if (category) {
      filtered =
        filtered.filter(
          e =>
            e.category ===
            category
        );
    }

    res.json({
      success: true,
      data: filtered,
    });
  });

  app.post(
    '/api/expenses',
    requireRoles(
      'Admin',
      'Project Lead',
      'Financial Analyst'
    ),
    async (req, res) => {
      const {
        title,
        category,
        amount,
        projectId,
        notes,
      } = req.body;

      if (!title || !amount) {
        return res.status(400).json({
          success: false,
          error:
            'Title and amount required',
        });
      }

      if (isSupabaseConfigured()) {
        try {
          const expense =
            await supabaseRepository.createExpense({
              title,
              category:
                category || 'Software',
              amount:
                Number(amount),
              projectId,
              notes,
              submittedById:
                currentUser.id,
            });

          await supabaseRepository.createNotification({
            title:
              'New Expense Claim',
            message: `${currentUser.name} submitted "${title}" for $${Number(
              amount
            ).toLocaleString()}`,
            type: 'approval',
          });

          return res.status(201).json({
            success: true,
            data: expense,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to create expense',
          });
        }
      }

      const proj =
        projects.find(
          p =>
            p.id ===
            projectId
        ) || projects[0];

      const newExpense: Expense = {
        id: `exp-${Date.now()}`,
        title,
        category:
          category || 'Software',
        amount: Number(amount),
        projectId: proj.id,
        projectName: proj.name,
        submittedBy:
          currentUser,
        submittedDate:
          new Date()
            .toISOString()
            .replace('T', ' ')
            .slice(0, 16),
        status: 'Pending',
        notes,
      };

      expenses.unshift(
        newExpense
      );

      notifications.unshift({
        id: `notif-${Date.now()}`,
        title:
          'New Expense Claim',
        message: `${currentUser.name} submitted "${title}" for $${Number(
          amount
        ).toLocaleString()}`,
        type: 'approval',
        timestamp: 'Just now',
        read: false,
      });

      res.status(201).json({
        success: true,
        data: newExpense,
      });
    }
  );

  app.put(
    '/api/expenses/:id/approve',
    requireRoles(
      'Admin',
      'Financial Analyst'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const existing =
            (
              await supabaseRepository.listExpenses()
            ).find(
              expense =>
                expense.id ===
                req.params.id
            );

          const expense =
            await supabaseRepository.approveExpense(
              req.params.id
            );

          if (!expense) {
            return res.status(404).json({
              success: false,
              error:
                'Expense not found',
            });
          }

          if (
            existing?.status !==
            'Approved'
          ) {
            await supabaseRepository.createNotification({
              title:
                'Expense Approved',
              message: `Expense "${expense.title}" was approved for $${expense.amount.toLocaleString()}.`,
              type: 'approval',
            });
          }

          return res.json({
            success: true,
            data: expense,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to approve expense',
          });
        }
      }

      const exp =
        expenses.find(
          e =>
            e.id ===
            req.params.id
        );

      if (!exp) {
        return res.status(404).json({
          success: false,
          error:
            'Expense not found',
        });
      }

      exp.status =
        'Approved';

      const proj =
        projects.find(
          p =>
            p.id ===
            exp.projectId
        );

      if (proj) {
        proj.spent +=
          exp.amount;

        const deptBudget =
          budgets.find(
            b =>
              b.department ===
              proj.department
          );

        if (deptBudget) {
          deptBudget.spent +=
            exp.amount;

          deptBudget.remaining =
            Math.max(
              0,
              deptBudget.allocated -
                deptBudget.spent
            );
        }
      }

      res.json({
        success: true,
        data: exp,
      });
    }
  );

  app.put(
    '/api/expenses/:id/reject',
    requireRoles(
      'Admin',
      'Financial Analyst'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const existing =
            (
              await supabaseRepository.listExpenses()
            ).find(
              expense =>
                expense.id ===
                req.params.id
            );

          const expense =
            await supabaseRepository.rejectExpense(
              req.params.id
            );

          if (!expense) {
            return res.status(404).json({
              success: false,
              error:
                'Expense not found',
            });
          }

          if (
            existing?.status !==
            'Rejected'
          ) {
            await supabaseRepository.createNotification({
              title:
                'Expense Rejected',
              message: `Expense "${expense.title}" was rejected.`,
              type: 'approval',
            });
          }

          return res.json({
            success: true,
            data: expense,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to reject expense',
          });
        }
      }

      const exp =
        expenses.find(
          e =>
            e.id ===
            req.params.id
        );

      if (!exp) {
        return res.status(404).json({
          success: false,
          error:
            'Expense not found',
        });
      }

      exp.status =
        'Rejected';

      res.json({
        success: true,
        data: exp,
      });
    }
  );

  // ============================================================
  // BUDGETS
  // ============================================================

  app.get('/api/budgets', async (req, res) => {
    if (isSupabaseConfigured()) {
      try {
        return res.json({
          success: true,
          data:
            await supabaseRepository.listBudgets(),
        });
      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to load budgets',
        });
      }
    }

    res.json({
      success: true,
      data: budgets,
    });
  });

  app.put(
    '/api/budgets/:id',
    requireRoles(
      'Admin',
      'Financial Analyst'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const budget =
            await supabaseRepository.updateBudget(
              req.params.id,
              Number(
                req.body.allocated
              )
            );

          if (!budget) {
            return res.status(404).json({
              success: false,
              error:
                'Budget category not found',
            });
          }

          return res.json({
            success: true,
            data: budget,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to update budget',
          });
        }
      }

      const b =
        budgets.find(
          item =>
            item.id ===
            req.params.id
        );

      if (!b) {
        return res.status(404).json({
          success: false,
          error:
            'Budget category not found',
        });
      }

      const { allocated } =
        req.body;

      if (
        allocated !==
        undefined
      ) {
        b.allocated =
          Number(allocated);

        b.remaining =
          Math.max(
            0,
            b.allocated -
              b.spent
          );
      }

      res.json({
        success: true,
        data: b,
      });
    }
  );

  // ============================================================
  // TEAM
  // ============================================================

  app.get('/api/team', async (req, res) => {
    if (isSupabaseConfigured()) {
      try {
        return res.json({
          success: true,
          data:
            await supabaseRepository.listTeam(),
        });
      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to load team',
        });
      }
    }

    res.json({
      success: true,
      data: team,
    });
  });

  app.post(
    '/api/team',
    requireRoles('Admin'),
    async (req, res) => {
      const {
        name,
        email,
        role,
        department,
      } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          success: false,
          error:
            'Name and email are required',
        });
      }

      if (isSupabaseConfigured()) {
        try {
          const member =
            await supabaseRepository.createTeamMember({
              name,
              email,
              role:
                role ||
                'Member',
              department:
                department ||
                'Engineering',
            });

          return res.status(201).json({
            success: true,
            data: member,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to add team member',
          });
        }
      }

      const nameParts =
        name
          .trim()
          .split(' ');

      const initials =
        nameParts.length > 1
          ? `${nameParts[0][0]}${
              nameParts[
                nameParts.length -
                  1
              ][0]
            }`.toUpperCase()
          : name
              .slice(0, 2)
              .toUpperCase();

      const newMember: TeamMember = {
        id: `user-${Date.now()}`,
        name,
        email,
        initials,
        role:
          role || 'Member',
        department:
          department ||
          'Engineering',
        activeProjects: 0,
        status: 'Active',
      };

      team.push(newMember);

      res.status(201).json({
        success: true,
        data: newMember,
      });
    }
  );

  // ============================================================
  // NOTIFICATIONS
  // ============================================================

  app.get(
    '/api/notifications',
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          return res.json({
            success: true,
            data:
              await supabaseRepository.listNotifications(),
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to load notifications',
          });
        }
      }

      res.json({
        success: true,
        data: notifications,
      });
    }
  );

  app.put(
    '/api/notifications/read-all',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer',
      'Financial Analyst',
      'Product Designer'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          await supabaseRepository.markAllNotificationsRead();

          return res.json({
            success: true,
            message:
              'All notifications marked as read',
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to update notifications',
          });
        }
      }

      notifications =
        notifications.map(
          n => ({
            ...n,
            read: true,
          })
        );

      res.json({
        success: true,
        message:
          'All notifications marked as read',
      });
    }
  );

  app.put(
    '/api/notifications/:id/read',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer',
      'Financial Analyst',
      'Product Designer'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const notification =
            await supabaseRepository.markNotificationRead(
              req.params.id
            );

          return res.json({
            success: true,
            data: notification,
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to update notification',
          });
        }
      }

      const notification =
        notifications.find(
          item =>
            item.id ===
            req.params.id
        );

      if (notification) {
        notification.read =
          true;
      }

      res.json({
        success: true,
        data: notification,
      });
    }
  );

  // ============================================================
  // ISSUES
  // ============================================================

  app.get(
    '/api/issues',
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          return res.json({
            success: true,
            data:
              await supabaseRepository.listIssues(),
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to load issues',
          });
        }
      }

      res.json({
        success: true,
        data: issues,
      });
    }
  );

  app.put(
    '/api/issues/:id/resolve',
    requireRoles(
      'Admin',
      'Project Lead'
    ),
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          await supabaseRepository.resolveIssue(
            req.params.id
          );

          return res.json({
            success: true,
            message: 'Issue resolved',
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to resolve issue',
          });
        }
      }

      issues =
        issues.filter(
          i =>
            i.id !==
            req.params.id
        );

      res.json({
        success: true,
        message: 'Issue resolved',
      });
    }
  );

  // ============================================================
  // ANALYTICS
  // ============================================================

  app.get(
    '/api/analytics',
    async (req, res) => {
      if (isSupabaseConfigured()) {
        try {
          const [
            supabaseBudgets,
            supabaseProjects,
            supabaseExpenses,
            supabaseIssues,
            supabaseTeam,
          ] =
            await Promise.all([
              supabaseRepository.listBudgets(),
              supabaseRepository.listProjects(),
              supabaseRepository.listExpenses(),
              supabaseRepository.listIssues(),
              supabaseRepository.listTeam(),
            ]);

          const totalAllocated =
            supabaseBudgets.reduce(
              (sum, budget) =>
                sum +
                budget.allocated,
              0
            );

          const totalSpent =
            supabaseBudgets.reduce(
              (sum, budget) =>
                sum +
                budget.spent,
              0
            );

          const pendingExpenses =
            supabaseExpenses.filter(
              expense =>
                expense.status ===
                'Pending'
            );

          return res.json({
            success: true,
            data: {
              totalAllocated,
              totalSpent,

              utilizationRate:
                totalAllocated >
                0
                  ? Math.round(
                      (totalSpent /
                        totalAllocated) *
                        100
                    )
                  : 0,

              activeProjectsCount:
                supabaseProjects.filter(
                  project =>
                    project.status ===
                    'Active'
                ).length,

              pendingExpensesCount:
                pendingExpenses.length,

              pendingExpensesAmount:
                pendingExpenses.reduce(
                  (
                    sum,
                    expense
                  ) =>
                    sum +
                    expense.amount,
                  0
                ),

              openIssuesCount:
                supabaseIssues.length,

              teamCount:
                supabaseTeam.length,
            },
          });
        } catch (error: any) {
          return res.status(500).json({
            success: false,
            error:
              error?.message ||
              'Failed to load analytics',
          });
        }
      }

      const totalAllocated =
        budgets.reduce(
          (sum, b) =>
            sum + b.allocated,
          0
        );

      const totalSpent =
        budgets.reduce(
          (sum, b) =>
            sum + b.spent,
          0
        );

      const activeProjectsCount =
        projects.filter(
          p =>
            p.status ===
            'Active'
        ).length;

      const pendingExpenses =
        expenses.filter(
          e =>
            e.status ===
            'Pending'
        );

      res.json({
        success: true,
        data: {
          totalAllocated,
          totalSpent,

          utilizationRate:
            totalAllocated >
            0
              ? Math.round(
                  (totalSpent /
                    totalAllocated) *
                    100
                )
              : 0,

          activeProjectsCount,

          pendingExpensesCount:
            pendingExpenses.length,

          pendingExpensesAmount:
            pendingExpenses.reduce(
              (sum, e) =>
                sum + e.amount,
              0
            ),

          openIssuesCount:
            issues.length,

          teamCount:
            team.length,
        },
      });
    }
  );

  // ============================================================
  // AI PROJECT ANALYSIS
  // ============================================================

  app.post(
    '/api/ai/analyze-project',
    requireRoles(
      'Admin',
      'Project Lead',
      'Senior Engineer',
      'Financial Analyst'
    ),
    async (req, res) => {
      try {
        const {
          projectId,
        } = req.body;

        const data =
          isSupabaseConfigured()
            ? await Promise.all([
                supabaseRepository.getProject(
                  projectId
                ),
                supabaseRepository.listTasks(
                  projectId
                ),
                supabaseRepository.listExpenses(),
              ])
            : [
                projects.find(
                  p =>
                    p.id ===
                    projectId
                ) ||
                  projects[0],
                tasks.filter(
                  t =>
                    t.projectId ===
                    projectId
                ),
                expenses,
              ] as const;

        const proj =
          data[0];

        const projTasks =
          data[1];

        const projExpenses =
          data[2].filter(
            expense =>
              expense.projectId ===
              proj?.id
          );

        if (!proj) {
          return res.status(404).json({
            success: false,
            error:
              'Project not found',
          });
        }

        if (!ai) {
          return res.json({
            success: true,
            analysis: {
              healthScore: 88,
              status: 'Healthy',

              riskSummary: `Project "${proj.name}" is operating normally with $${proj.spent.toLocaleString()} spent out of $${proj.budget.toLocaleString()} budget (${Math.round(
                (proj.spent /
                  proj.budget) *
                  100
              )}%).`,

              recommendations: [
                'Continue monitoring upcoming milestone deliverables.',
                'Ensure all high-priority task reviews are completed on schedule.',
              ],
            },
          });
        }

        const prompt = `
Analyze this enterprise project and provide a JSON summary.

Project Name: ${proj.name}
Department: ${proj.department}
Budget: $${proj.budget}
Spent: $${proj.spent}
Progress: ${proj.progress}%
Active Tasks: ${projTasks.length}
Expenses Submitted: ${projExpenses.length}

Format response as strict valid JSON:

{
  "healthScore": 85,
  "status": "Healthy",
  "riskSummary": "1-2 sentence assessment",
  "recommendations": ["rec1", "rec2"]
}
`;

        const response =
          await ai.models.generateContent({
            model:
              'gemini-2.5-flash',
            contents: prompt,
          });

        const responseText =
          response.text || '';

        const jsonMatch =
          responseText.match(
            /\{[\s\S]*\}/
          );

        if (jsonMatch) {
          const parsed =
            JSON.parse(
              jsonMatch[0]
            );

          return res.json({
            success: true,
            analysis: parsed,
          });
        }

        return res.json({
          success: true,
          analysis: {
            healthScore: 82,
            status: 'Healthy',
            riskSummary:
              responseText ||
              'Project metrics within expected operational parameters.',
            recommendations: [
              'Review resource allocation for Q3 milestones.',
            ],
          },
        });
      } catch (error: any) {
        console.error(
          'AI analysis error:',
          error
        );

        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            'Failed to analyze project',
        });
      }
    }
  );

  // ============================================================
  // VITE
  // ============================================================

  if (
    process.env.NODE_ENV !==
    'production'
  ) {
    const vite =
      await createViteServer({
        server: {
          middlewareMode: true,
          watch:
            process.env
              .DISABLE_HMR ===
            'true'
              ? null
              : {},
        },
        appType: 'spa',
      });

    app.use(
      vite.middlewares
    );

    app.use(
      '*',
      async (
        req,
        res,
        next
      ) => {
        const url =
          req.originalUrl;

        try {
          const template =
            fs.readFileSync(
              path.resolve(
                process.cwd(),
                'index.html'
              ),
              'utf-8'
            );

          const html =
            await vite.transformIndexHtml(
              url,
              template
            );

          res
            .status(200)
            .set({
              'Content-Type':
                'text/html',
            })
            .end(html);
        } catch (error) {
          next(error);
        }
      }
    );
  } else {
    const distPath =
      path.join(
        process.cwd(),
        'dist'
      );

    app.use(
      express.static(
        distPath
      )
    );

    app.get(
      '*',
      (req, res) => {
        res.sendFile(
          path.join(
            distPath,
            'index.html'
          )
        );
      }
    );
  }

  // ============================================================
  // START SERVER
  // ============================================================

  const HOST =
    BIND_HOST;

  app.listen(
    PORT,
    HOST,
    () => {
      const publicUrl =
        `http://localhost:${PORT}`;

      console.log('');
      console.log(
        '=========================================='
      );
      console.log(
        ' ProjectFlow Server'
      );
      console.log(
        '=========================================='
      );
      console.log(
        ` Server: ${publicUrl}`
      );
      console.log(
        ` Supabase: ${
          isSupabaseConfigured()
            ? 'CONNECTED'
            : 'NOT CONFIGURED'
        }`
      );
      console.log(
        ` Gemini: ${
          process.env.GEMINI_API_KEY
            ? 'CONFIGURED'
            : 'NOT CONFIGURED'
        }`
      );
      console.log(
        '=========================================='
      );
      console.log('');
    }
  );
}

startServer().catch(error => {
  console.error(
    'Failed to start server:',
    error
  );

  process.exit(1);
});