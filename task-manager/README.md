# Task & Case Management System

A full-stack task and case management system built with **FastAPI**, **React**, and **PostgreSQL**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11 + FastAPI |
| Frontend | React 18 + Vite |
| Database | PostgreSQL 15 |
| Auth | JWT (python-jose) |
| ORM | SQLAlchemy + Alembic |
| State | Zustand + React Query |
| Charts | Recharts |
| Container | Docker + Docker Compose |

---

## Features

- **Authentication** — Register / Login / JWT-protected routes / Role-based access (admin/user)
- **Case Management** — Create, read, update, delete cases with status tracking (Open / In Progress / Closed)
- **Task Management** — Add tasks to cases, assign users, set priority and due dates, update status (Todo / Doing / Done)
- **Dashboard** — Live stats: total cases, open vs closed, tasks by status, overdue count with Recharts visualisations
- **API** — Paginated & filtered endpoints, proper status codes, full error handling
- **API Docs** — Auto-generated Swagger UI at `/docs`

---

## Quick Start (Docker — recommended)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)

### Steps

```bash
# 1. Clone / unzip the project
cd task-manager

# 2. Start all services
docker-compose up --build

# 3. Open the app
# Frontend:  http://localhost:5173
# API docs:  http://localhost:8000/docs
```

That's it. The database tables are created automatically on first run.

### Create your first admin user

Visit `http://localhost:5173/register`, fill in the form, and select **Admin** as the role.

---

## Local Development (without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your local PostgreSQL connection string

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install

# Edit vite.config.js proxy target to http://localhost:8000
npm run dev
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres:password@db:5432/taskmanager` | PostgreSQL connection URL |
| `SECRET_KEY` | *(change this!)* | JWT signing secret |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiry (24 hours) |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/auth/me` | Current user info |
| GET | `/cases` | List cases (paginated, filterable) |
| POST | `/cases` | Create case |
| GET | `/cases/{id}` | Get case by ID |
| PUT | `/cases/{id}` | Update case |
| DELETE | `/cases/{id}` | Delete case |
| GET | `/tasks` | List tasks (paginated, filterable) |
| POST | `/tasks` | Create task |
| GET | `/tasks/{id}` | Get task by ID |
| PUT | `/tasks/{id}` | Update task (status, assignee, etc.) |
| DELETE | `/tasks/{id}` | Delete task |
| GET | `/dashboard/stats` | Aggregated statistics |
| GET | `/users` | List all users |

Full interactive docs at **http://localhost:8000/docs**

### Filtering examples

```
GET /cases?status=open&search=payment&page=1&size=10
GET /tasks?case_id=3&status=todo&priority=high
```

---

## Project Structure

```
task-manager/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, router setup
│   │   ├── core/
│   │   │   ├── config.py        # Settings / env vars
│   │   │   ├── database.py      # SQLAlchemy engine + session
│   │   │   └── security.py      # JWT + password hashing
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── case.py
│   │   │   └── task.py
│   │   ├── schemas/
│   │   │   └── schemas.py       # Pydantic request/response models
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── cases.py
│   │       ├── tasks.py
│   │       ├── dashboard.py
│   │       └── users.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Router setup
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Global styles
│   │   ├── api/index.js         # Axios client + all API calls
│   │   ├── store/authStore.js   # Zustand auth state
│   │   ├── components/
│   │   │   └── Layout.jsx       # Sidebar + outlet
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── RegisterPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── CasesPage.jsx
│   │       ├── CaseDetailPage.jsx
│   │       └── TasksPage.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
└── docker-compose.yml
```

---

## Submission Checklist

- [x] GitHub repository ready
- [x] README with setup steps
- [x] API documentation at `/docs`
- [x] Authentication (JWT)
- [x] Case management (CRUD + filters + pagination)
- [x] Task management (CRUD + assign + status update)
- [x] Dashboard with stats and charts
- [x] Role-based access (admin / user)
- [x] Docker Compose for one-command setup
