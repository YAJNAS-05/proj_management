export type UserRole      = "SUPER_ADMIN" | "ORG_ADMIN" | "PROJECT_MANAGER" | "MEMBER" | "VIEWER"
export type TaskStatus    = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "CANCELLED"
export type Priority      = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"
export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED"
export type TimerState    = "IDLE" | "RUNNING" | "PAUSED" | "STOPPED"

export interface Organization { id: string; name: string; slug: string; logoUrl?: string; plan: string; createdAt: string }
export interface User { id: string; email: string; fullName: string; avatarUrl?: string; role: UserRole; timezone: string; isActive: boolean; organization?: Organization; createdAt: string }
export interface Workspace { id: string; name: string; color?: string; icon?: string; isPrivate: boolean; createdAt: string }
export interface Project { id: string; name: string; description?: string; status: ProjectStatus; priority: Priority; startDate?: string; dueDate?: string; budget?: number; color?: string; workspace?: Workspace; createdBy?: User; createdAt: string; updatedAt: string }
export interface TaskList { id: string; name: string; position: number; color?: string; project?: Project; createdAt: string }
export interface ProjectMember { id: string; project: Project; user: User; role: UserRole; joinedAt: string }
export interface Task { id: string; title: string; description?: string; status: TaskStatus; priority: Priority; project?: Project; taskList?: TaskList; parentTask?: Task; assignee?: User; reporter?: User; startDate?: string; dueDate?: string; estimatedHours?: number; position: number; tags?: string[]; customFields?: Record<string, unknown>; createdAt: string; updatedAt: string }
export interface TimerSession { id: string; task?: Task; user?: User; state: TimerState; startedAt?: string; pausedAt?: string; resumedAt?: string; stoppedAt?: string; totalDurationSeconds: number; timezone: string; notes?: string; billable: boolean; createdAt: string }
export interface TimelineEvent { id: string; entityType: string; entityId: string; project?: Project; user?: User; eventType: string; eventTimestamp: string; previousValue?: Record<string, unknown>; newValue?: Record<string, unknown>; durationSinceLastEvent?: number; createdAt: string }
export interface Comment { id: string; task?: Task; user?: User; content: string; isEdited: boolean; createdAt: string; updatedAt: string }
export interface AuthResponse { accessToken: string; refreshToken: string; tokenType: string; userId: string; email: string; fullName: string; role: UserRole; organizationId: string }
export interface ApiResponse<T> { success: boolean; message?: string; data: T }
export interface PageResponse<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number }
