from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date
from app.models.user import UserRole
from app.models.case import CaseStatus
from app.models.task import TaskPriority, TaskStatus

# ─── Auth ────────────────────────────────────────────────────────────────────
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.user

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    created_at: datetime
    class Config: from_attributes = True

# ─── Cases ───────────────────────────────────────────────────────────────────
class CaseCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: CaseStatus = CaseStatus.open

class CaseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[CaseStatus] = None

class CaseOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: CaseStatus
    created_at: datetime
    created_by: Optional[int]
    class Config: from_attributes = True

# ─── Tasks ───────────────────────────────────────────────────────────────────
class TaskCreate(BaseModel):
    name: str
    case_id: int
    assigned_user_id: Optional[int] = None
    priority: TaskPriority = TaskPriority.medium
    status: TaskStatus = TaskStatus.todo
    due_date: Optional[date] = None

class TaskUpdate(BaseModel):
    name: Optional[str] = None
    assigned_user_id: Optional[int] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    due_date: Optional[date] = None

class TaskOut(BaseModel):
    id: int
    name: str
    case_id: int
    assigned_user_id: Optional[int]
    priority: TaskPriority
    status: TaskStatus
    due_date: Optional[date]
    created_at: datetime
    assigned_user: Optional[UserOut] = None
    class Config: from_attributes = True

# ─── Dashboard ───────────────────────────────────────────────────────────────
class DashboardStats(BaseModel):
    total_cases: int
    open_cases: int
    in_progress_cases: int
    closed_cases: int
    total_tasks: int
    todo_tasks: int
    doing_tasks: int
    done_tasks: int
    overdue_tasks: int
