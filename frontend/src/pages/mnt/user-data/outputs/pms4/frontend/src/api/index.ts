import api from './client'
import type { AuthResponse, Project, Task, TimerSession, TimelineEvent, User, Workspace, ApiResponse, PageResponse, Comment } from '@/types'

// Auth
export const authApi = {
  register: (d: { fullName: string; email: string; password: string; organizationName?: string }) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', d).then(r => r.data.data),
  login: (d: { email: string; password: string }) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', d).then(r => r.data.data),
}

// Users
export const usersApi = {
  me:         () => api.get<ApiResponse<User>>('/users/me').then(r => r.data.data),
  orgUsers:   () => api.get<ApiResponse<User[]>>('/users/org').then(r => r.data.data),
  update:     (d: Partial<User>) => api.put<ApiResponse<User>>('/users/me', d).then(r => r.data.data),
}

// Workspaces
export const workspacesApi = {
  list:   () => api.get<ApiResponse<Workspace[]>>('/workspaces').then(r => r.data.data),
  create: (d: { name: string; color?: string }) => api.post<ApiResponse<Workspace>>('/workspaces', d).then(r => r.data.data),
}

// Projects
export const projectsApi = {
  list:    () => api.get<ApiResponse<Project[]>>('/projects').then(r => r.data.data),
  get:     (id: string) => api.get<ApiResponse<Project>>(`/projects/${id}`).then(r => r.data.data),
  create:  (d: Partial<Project> & { workspaceId: string }) => api.post<ApiResponse<Project>>('/projects', d).then(r => r.data.data),
  update:  (id: string, d: Partial<Project>) => api.put<ApiResponse<Project>>(`/projects/${id}`, d).then(r => r.data.data),
  delete:  (id: string) => api.delete(`/projects/${id}`),
  members: (id: string) => api.get<ApiResponse<any[]>>(`/projects/${id}/members`).then(r => r.data.data),
}

// Tasks
export const tasksApi = {
  byProject:  (pid: string) => api.get<ApiResponse<Task[]>>(`/projects/${pid}/tasks`).then(r => r.data.data),
  get:         (id: string) => api.get<ApiResponse<Task>>(`/tasks/${id}`).then(r => r.data.data),
  create:      (pid: string, d: Partial<Task>) => api.post<ApiResponse<Task>>(`/projects/${pid}/tasks`, d).then(r => r.data.data),
  update:      (id: string, d: Partial<Task>) => api.put<ApiResponse<Task>>(`/tasks/${id}`, d).then(r => r.data.data),
  updateStatus:(id: string, status: string) => api.patch<ApiResponse<Task>>(`/tasks/${id}/status`, { status }).then(r => r.data.data),
  subtasks:    (id: string) => api.get<ApiResponse<Task[]>>(`/tasks/${id}/subtasks`).then(r => r.data.data),
  comments:    (id: string) => api.get<ApiResponse<Comment[]>>(`/tasks/${id}/comments`).then(r => r.data.data),
  addComment:  (id: string, content: string) => api.post<ApiResponse<Comment>>(`/tasks/${id}/comments`, { content }).then(r => r.data.data),
}

// Timer
export const timerApi = {
  start:        (taskId: string, d?: { notes?: string; billable?: boolean }) => api.post<ApiResponse<TimerSession>>(`/tasks/${taskId}/timer/start`, d).then(r => r.data.data),
  pause:        (id: string) => api.post<ApiResponse<TimerSession>>(`/timer-sessions/${id}/pause`).then(r => r.data.data),
  resume:       (id: string) => api.post<ApiResponse<TimerSession>>(`/timer-sessions/${id}/resume`).then(r => r.data.data),
  stop:         (id: string) => api.post<ApiResponse<TimerSession>>(`/timer-sessions/${id}/stop`).then(r => r.data.data),
  taskSessions: (taskId: string) => api.get<ApiResponse<TimerSession[]>>(`/tasks/${taskId}/timer-sessions`).then(r => r.data.data),
  active:       () => api.get<ApiResponse<TimerSession | null>>('/timer-sessions/active').then(r => r.data.data),
  my:           () => api.get<ApiResponse<TimerSession[]>>('/timer-sessions/my').then(r => r.data.data),
}

// Timeline
export const timelineApi = {
  byProject: (projectId: string, page = 0) =>
    api.get<ApiResponse<PageResponse<TimelineEvent>>>(`/timeline?projectId=${projectId}&page=${page}`).then(r => r.data.data),
  byTask: (taskId: string) =>
    api.get<ApiResponse<PageResponse<TimelineEvent>>>(`/timeline/tasks/${taskId}`).then(r => r.data.data),
}

// Reports
export const reportsApi = {
  timeTracking:   (projectId: string) => api.get<ApiResponse<Record<string, unknown>>>(`/reports/time-tracking?projectId=${projectId}`).then(r => r.data.data),
  taskCompletion: (projectId: string) => api.get<ApiResponse<Record<string, unknown>>>(`/reports/task-completion?projectId=${projectId}`).then(r => r.data.data),
}
