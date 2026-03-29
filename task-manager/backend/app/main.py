from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
import app.models  # noqa: ensure models are registered
from app.routers import auth, cases, tasks, dashboard, users

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Task & Case Management API",
    description="Full-stack task and case management system",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cases.router)
app.include_router(tasks.router)
app.include_router(dashboard.router)
app.include_router(users.router)

@app.get("/")
def root():
    return {"message": "Task & Case Management API", "docs": "/docs"}
