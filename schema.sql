-- ORGANIZATIONS
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    plan VARCHAR(50) DEFAULT 'FREE',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    role VARCHAR(50) NOT NULL DEFAULT 'MEMBER',
    timezone VARCHAR(100) DEFAULT 'UTC',
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- WORKSPACES (like ClickUp Spaces)
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(20),
    icon VARCHAR(50),
    is_private BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- PROJECTS
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'ACTIVE',      -- ACTIVE, ON_HOLD, COMPLETED, ARCHIVED
    priority VARCHAR(20) DEFAULT 'MEDIUM',     -- CRITICAL, HIGH, MEDIUM, LOW
    start_date DATE,
    due_date DATE,
    budget DECIMAL(15,2),
    color VARCHAR(20),
    cover_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- PROJECT MEMBERS
CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'MEMBER',
    joined_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(project_id, user_id)
);

-- TASK LISTS (like ClickUp Lists)
CREATE TABLE task_lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    position INT DEFAULT 0,
    color VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- TASKS
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_list_id UUID REFERENCES task_lists(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    parent_task_id UUID REFERENCES tasks(id),             -- for subtasks
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'TODO',                    -- TODO, IN_PROGRESS, IN_REVIEW, DONE, CANCELLED
    priority VARCHAR(20) DEFAULT 'MEDIUM',
    assignee_id UUID REFERENCES users(id),
    reporter_id UUID REFERENCES users(id),
    start_date DATE,
    due_date DATE,
    estimated_hours DECIMAL(6,2),
    position INT DEFAULT 0,
    tags TEXT[],
    custom_fields JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- TASK DEPENDENCIES
CREATE TABLE task_dependencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    depends_on_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    dependency_type VARCHAR(50) DEFAULT 'BLOCKS',         -- BLOCKS, RELATES_TO, DUPLICATES
    UNIQUE(task_id, depends_on_task_id)
);

-- TIMER SESSIONS (core feature)
CREATE TABLE timer_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    state VARCHAR(20) NOT NULL DEFAULT 'IDLE',            -- IDLE, RUNNING, PAUSED, STOPPED
    started_at TIMESTAMPTZ,                               -- java.time.Instant
    paused_at TIMESTAMPTZ,
    resumed_at TIMESTAMPTZ,
    stopped_at TIMESTAMPTZ,
    total_duration_seconds BIGINT DEFAULT 0,              -- java.time.Duration.getSeconds()
    timezone VARCHAR(100) DEFAULT 'UTC',                  -- ZoneId for display
    notes TEXT,
    billable BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- TIMELINE EVENTS (every click tracked here)
CREATE TABLE timeline_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,                     -- TASK, TIMER_SESSION, PROJECT, etc.
    entity_id UUID NOT NULL,
    project_id UUID REFERENCES projects(id),
    user_id UUID REFERENCES users(id),
    event_type VARCHAR(100) NOT NULL,                     -- TIMER_STARTED, TIMER_PAUSED, TIMER_RESUMED, TIMER_STOPPED,
                                                          -- TASK_CREATED, STATUS_CHANGED, ASSIGNEE_CHANGED, etc.
    event_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),   -- java.time.Instant
    previous_value JSONB,                                 -- what it was before
    new_value JSONB,                                      -- what it changed to
    duration_since_last_event BIGINT,                     -- seconds (java.time.Duration)
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_timeline_entity ON timeline_events(entity_id, event_timestamp DESC);
CREATE INDEX idx_timeline_project ON timeline_events(project_id, event_timestamp DESC);

-- COMMENTS
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    parent_comment_id UUID REFERENCES comments(id),
    content TEXT NOT NULL,
    mentions UUID[],
    attachments JSONB DEFAULT '[]',
    is_edited BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- NOTIFICATIONS
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255),
    message TEXT,
    entity_type VARCHAR(50),
    entity_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- AUDIT LOGS
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    changes JSONB,
    performed_at TIMESTAMPTZ DEFAULT now()
);
