import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { uuid } from 'uuidv4';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Models & Mock DB ---
interface Organization {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

interface User {
  id: string;
  organization_id: string;
  email: string;
  full_name: string;
  role: 'SUPER_ADMIN' | 'ORG_ADMIN' | 'PROJECT_MANAGER' | 'MEMBER' | 'VIEWER';
  timezone: string;
}

interface Workspace {
  id: string;
  organization_id: string;
  name: string;
  color?: string;
  icon?: string;
}

interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  start_date?: string;
  due_date?: string;
}

interface TaskList {
  id: string;
  project_id: string;
  name: string;
  position: number;
}

interface Task {
  id: string;
  task_list_id: string;
  project_id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  assignee_id?: string;
  due_date?: string;
  estimated_hours?: number;
}

interface TimerSession {
  id: string;
  task_id: string;
  user_id: string;
  state: 'IDLE' | 'RUNNING' | 'PAUSED' | 'STOPPED';
  started_at?: string;
  paused_at?: string;
  resumed_at?: string;
  stopped_at?: string;
  total_duration_seconds: number;
  timezone: string;
  notes?: string;
  billable: boolean;
}

interface TimelineEvent {
  id: string;
  entity_type: string;
  entity_id: string;
  project_id?: string;
  user_id: string;
  event_type: string;
  event_timestamp: string;
  description: string;
  metadata?: {
    duration?: number;
    newStatus?: string;
    [key: string]: any;
  };
  previous_value?: any;
  new_value?: any;
  duration_since_last_event?: number;
}

const db = {
  organizations: [] as Organization[],
  users: [] as User[],
  workspaces: [] as Workspace[],
  projects: [] as Project[],
  taskLists: [] as TaskList[],
  tasks: [] as Task[],
  timerSessions: [] as TimerSession[],
  timelineEvents: [] as TimelineEvent[]
};

// Seed initial data
const orgId = uuid();
const userId = uuid();
const workspaceId = uuid();
const projectId = uuid();
const listId = uuid();

db.organizations.push({ id: orgId, name: 'Acme Corp', slug: 'acme', created_at: new Date().toISOString() });
db.users.push({ id: userId, organization_id: orgId, email: 'admin@acme.com', full_name: 'Admin User', role: 'ORG_ADMIN', timezone: 'UTC' });
db.users.push({ id: uuid(), organization_id: orgId, email: 'sanjay@acme.com', full_name: 'Sanjay Karthik', role: 'PROJECT_MANAGER', timezone: 'UTC' });
db.workspaces.push({ id: workspaceId, organization_id: orgId, name: 'Engineering', color: '#3b82f6' });
db.projects.push(
  { id: projectId, workspace_id: workspaceId, name: 'NexTask Launch', status: 'ACTIVE', priority: 'HIGH' },
  { id: uuid(), workspace_id: workspaceId, name: 'Mobile App Refresh', status: 'ON_HOLD', priority: 'MEDIUM' },
  { id: uuid(), workspace_id: workspaceId, name: 'Enterprise API', status: 'ACTIVE', priority: 'CRITICAL' }
);
db.taskLists.push(
  { id: listId, project_id: projectId, name: 'Backlog', position: 0 },
  { id: uuid(), project_id: projectId, name: 'In Progress', position: 1 },
  { id: uuid(), project_id: projectId, name: 'Done', position: 2 }
);

const initialTasks = [
  'Define MVP Features',
  'Design Architecture',
  'Setup PostgreSQL Schema',
  'Implement JWT Auth',
  'Real-time Dashboard'
];
initialTasks.forEach((title, i) => {
  const taskId = uuid();
  db.tasks.push({ 
    id: taskId, 
    project_id: projectId, 
    task_list_id: listId, 
    title, 
    status: i === 4 ? 'DONE' : 'TODO', 
    priority: i === 0 ? 'CRITICAL' : 'HIGH' 
  });

  if (i === 4) {
    db.timelineEvents.push({
      id: uuid(),
      entity_type: 'TASK',
      entity_id: taskId,
      project_id: projectId,
      user_id: userId,
      event_type: 'TASK_COMPLETED',
      event_timestamp: new Date().toISOString(),
      description: `Requirement finalized: Real-time Dashboard marked as DONE`,
      metadata: { newStatus: 'DONE' }
    });
  }
});

db.timelineEvents.push({
  id: uuid(),
  entity_type: 'PROJECT',
  entity_id: projectId,
  project_id: projectId,
  user_id: userId,
  event_type: 'PROJECT_INITIATED',
  event_timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
  description: `New mission sequence initiated: NexTask Launch phase established.`,
  metadata: {}
});

// --- Server Setup ---
async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  app.use(express.json());

  // Broadcast helper
  const broadcast = (type: string, data: any) => {
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type, data }));
      }
    });
  };

  const logEvent = (event: Omit<TimelineEvent, 'id'>) => {
    const newEvent = { ...event, id: uuid() };
    db.timelineEvents.push(newEvent);
    broadcast('timeline_update', newEvent);
    return newEvent;
  };

  // --- API Routes ---
  app.get('/api/auth/me', (req, res) => {
    res.json(db.users[0]);
  });

  app.get('/api/users', (req, res) => res.json(db.users));

  app.post('/api/tasks', (req, res) => {
    const taskData = req.body;
    const newTask = {
      ...taskData,
      id: uuid(),
      status: taskData.status || 'TODO',
      priority: taskData.priority || 'MEDIUM',
    };
    db.tasks.push(newTask);
    
    logEvent({
      entity_type: 'TASK',
      entity_id: newTask.id,
      project_id: newTask.project_id,
      user_id: db.users[0].id,
      event_type: 'TASK_CREATED',
      event_timestamp: new Date().toISOString(),
      description: `Task "${newTask.title}" created in list "${db.taskLists.find(l => l.id === newTask.task_list_id)?.name}"`,
      new_value: newTask
    });

    res.json(newTask);
  });

  app.get('/api/workspaces', (req, res) => res.json(db.workspaces));

  app.post('/api/projects', (req, res) => {
    const projectData = req.body;
    const newProject = {
      ...projectData,
      id: uuid(),
      status: projectData.status || 'ACTIVE',
      priority: projectData.priority || 'MEDIUM',
    };
    db.projects.push(newProject);
    
    logEvent({
      entity_type: 'PROJECT',
      entity_id: newProject.id,
      project_id: newProject.id,
      user_id: db.users[0].id,
      event_type: 'PROJECT_CREATED',
      event_timestamp: new Date().toISOString(),
      description: `Project "${newProject.name}" initiated: Mission phase established.`,
      new_value: newProject
    });

    res.json(newProject);
  });

  app.get('/api/projects', (req, res) => res.json(db.projects));
  app.get('/api/projects/:id', (req, res) => res.json(db.projects.find(p => p.id === req.params.id)));
  
  app.get('/api/projects/:id/tasks', (req, res) => {
    res.json(db.tasks.filter(t => t.project_id === req.params.id));
  });

  app.get('/api/projects/:id/lists', (req, res) => {
    res.json(db.taskLists.filter(l => l.project_id === req.params.id));
  });

  // Timer Logic
  app.get('/api/tasks/:id/timer/active', (req, res) => {
    const session = db.timerSessions.find(s => s.task_id === req.params.id && s.state !== 'STOPPED');
    res.json(session || null);
  });

  app.post('/api/tasks/:id/timer/start', (req, res) => {
    const taskId = req.params.id;
    const userId = db.users[0].id;
    
    let session = db.timerSessions.find(s => s.task_id === taskId && s.state !== 'STOPPED');
    const now = new Date().toISOString();

    if (!session) {
      session = {
        id: uuid(),
        task_id: taskId,
        user_id: userId,
        state: 'RUNNING',
        started_at: now,
        total_duration_seconds: 0,
        timezone: 'UTC',
        billable: false
      };
      db.timerSessions.push(session);
    } else {
      session.state = 'RUNNING';
      session.resumed_at = now;
    }

    const task = db.tasks.find(t => t.id === taskId);
    logEvent({
      entity_type: 'TIMER_SESSION',
      entity_id: session.id,
      project_id: task?.project_id,
      user_id: userId,
      event_type: 'TIMER_STARTED',
      event_timestamp: now,
      description: `Timer started for task: ${task?.title || 'Unknown Task'}`,
      new_value: { state: 'RUNNING', started_at: now }
    });

    res.json(session);
  });

  app.post('/api/timer-sessions/:id/pause', (req, res) => {
    const session = db.timerSessions.find(s => s.id === req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const now = new Date();
    const startTime = new Date(session.resumed_at || session.started_at || now);
    const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);

    session.state = 'PAUSED';
    session.paused_at = now.toISOString();
    session.total_duration_seconds += elapsed;

    const task = db.tasks.find(t => t.id === session.task_id);
    logEvent({
      entity_type: 'TIMER_SESSION',
      entity_id: session.id,
      project_id: task?.project_id,
      user_id: session.user_id,
      event_type: 'TIMER_PAUSED',
      event_timestamp: now.toISOString(),
      description: `Timer paused for task: ${task?.title || 'Unknown Task'}`,
      metadata: { duration: elapsed },
      new_value: { state: 'PAUSED', elapsedSeconds: elapsed }
    });

    res.json(session);
  });

  app.post('/api/timer-sessions/:id/stop', (req, res) => {
    const session = db.timerSessions.find(s => s.id === req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const now = new Date();
    if (session.state === 'RUNNING') {
      const startTime = new Date(session.resumed_at || session.started_at || now);
      const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      session.total_duration_seconds += elapsed;
    }

    session.state = 'STOPPED';
    session.stopped_at = now.toISOString();

    const task = db.tasks.find(t => t.id === session.task_id);
    logEvent({
      entity_type: 'TIMER_SESSION',
      entity_id: session.id,
      project_id: task?.project_id,
      user_id: session.user_id,
      event_type: 'TIMER_STOPPED',
      event_timestamp: now.toISOString(),
      description: `Timer stopped for task: ${task?.title || 'Unknown Task'}`,
      metadata: { duration: session.total_duration_seconds },
      new_value: { state: 'STOPPED', totalSeconds: session.total_duration_seconds }
    });

    res.json(session);
  });

  app.patch('/api/timer-sessions/:id', (req, res) => {
    const session = db.timerSessions.find(s => s.id === req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    if (req.body.notes !== undefined) session.notes = req.body.notes;
    if (req.body.billable !== undefined) session.billable = req.body.billable;

    res.json(session);
  });

  app.patch('/api/tasks/:id/status', (req, res) => {
    const { status } = req.body;
    const task = db.tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const previousStatus = task.status;
    task.status = status;

    logEvent({
      entity_type: 'TASK',
      entity_id: task.id,
      project_id: task.project_id,
      user_id: db.users[0].id,
      event_type: 'STATUS_CHANGED',
      event_timestamp: new Date().toISOString(),
      description: `Task "${task.title}" status updated to ${status}`,
      metadata: { newStatus: status },
      previous_value: { status: previousStatus },
      new_value: { status: status }
    });

    res.json(task);
  });

  app.get('/api/timeline', (req, res) => {
    const { projectId, userId, entityType, eventTypes, from, to } = req.query;
    let events = [...db.timelineEvents];
    
    if (projectId) {
      events = events.filter(e => e.project_id === projectId);
    }
    if (userId) {
      events = events.filter(e => e.user_id === userId);
    }
    if (entityType) {
      events = events.filter(e => e.entity_type === entityType);
    }
    if (eventTypes) {
      const types = Array.isArray(eventTypes) ? eventTypes : [eventTypes];
      events = events.filter(e => types.includes(e.event_type));
    }
    if (from) {
      events = events.filter(e => e.event_timestamp >= (from as string));
    }
    if (to) {
      // Adding time to 'to' date to include the entire day
      const toDate = new Date(to as string);
      toDate.setHours(23, 59, 59, 999);
      events = events.filter(e => e.event_timestamp <= toDate.toISOString());
    }
    
    res.json(events.sort((a, b) => b.event_timestamp.localeCompare(a.event_timestamp)));
  });

  // --- Vite / Production Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
