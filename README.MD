# PMS — Enterprise Project Management System

A full-stack project management platform with task tracking, time tracking, timeline events, and real-time WebSocket updates.

## Tech Stack

**Frontend**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Zustand (state management)
- TanStack Query (data fetching)
- Axios
- Recharts
- Radix UI
- date-fns

**Backend**
- Java 21 + Spring Boot 3.2.5
- Spring Security + JWT
- Spring Data JPA + Hibernate
- PostgreSQL
- Flyway (database migrations)
- WebSocket (STOMP)
- Swagger / OpenAPI

## Project Structure

```
PMS/
├── frontend/          # React + Vite frontend
├── backend/           # Spring Boot backend
└── README.md
```

## Prerequisites

- Node.js 18+
- Java 21
- Maven 3.8+
- PostgreSQL 14+

## Getting Started

### 1. Database Setup

```sql
CREATE DATABASE pmsdb;
CREATE USER pmsuser WITH PASSWORD 'pmspassword';
GRANT ALL PRIVILEGES ON DATABASE pmsdb TO pmsuser;
ALTER DATABASE pmsdb OWNER TO pmsuser;
```

### 2. Backend

```bash
cd backend
mvn clean spring-boot:run
```

Runs on → http://localhost:8080/api  
Swagger UI → http://localhost:8080/api/swagger-ui.html

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on → http://localhost:5173

## Features

- **Authentication** — Register, login, JWT access + refresh tokens
- **Organizations & Workspaces** — Multi-tenant workspace management
- **Projects** — Create, update, delete projects with members
- **Tasks** — Full task management with subtasks, comments, priorities
- **Time Tracker** — Start, pause, resume, stop timers per task
- **Timeline** — Real-time event log via WebSocket
- **Reports** — Time tracking and task completion reports
- **Swagger UI** — Full API documentation at `/api/swagger-ui.html`

## Environment

Backend config is in `backend/src/main/resources/application.yml`.  
Update DB credentials there if different from defaults.

## License

MIT
