"""
app/schemas/task.py — Pydantic request/response schemas for OpsTask
"""
from __future__ import annotations
import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.models.task import TaskPriority, TaskStatus, Department


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: Optional[str] = None
    department: Department
    priority: TaskPriority = TaskPriority.medium
    room_number: Optional[str] = None
    assignee_id: Optional[uuid.UUID] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=255)
    description: Optional[str] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    room_number: Optional[str] = None
    assignee_id: Optional[uuid.UUID] = None


class TaskOut(BaseModel):
    id: uuid.UUID
    title: str
    description: Optional[str]
    department: Department
    priority: TaskPriority
    status: TaskStatus
    room_number: Optional[str]
    assignee_id: Optional[uuid.UUID]
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]
    ai_suggested: int
    ai_routing_note: Optional[str]

    model_config = {"from_attributes": True}
