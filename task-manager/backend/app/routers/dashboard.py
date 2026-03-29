from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.case import Case, CaseStatus
from app.models.task import Task, TaskStatus
from app.schemas.schemas import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStats)
def get_stats(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    today = date.today()
    return DashboardStats(
        total_cases=db.query(Case).count(),
        open_cases=db.query(Case).filter(Case.status == CaseStatus.open).count(),
        in_progress_cases=db.query(Case).filter(Case.status == CaseStatus.in_progress).count(),
        closed_cases=db.query(Case).filter(Case.status == CaseStatus.closed).count(),
        total_tasks=db.query(Task).count(),
        todo_tasks=db.query(Task).filter(Task.status == TaskStatus.todo).count(),
        doing_tasks=db.query(Task).filter(Task.status == TaskStatus.doing).count(),
        done_tasks=db.query(Task).filter(Task.status == TaskStatus.done).count(),
        overdue_tasks=db.query(Task).filter(
            Task.due_date < today,
            Task.status != TaskStatus.done
        ).count(),
    )
