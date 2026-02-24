"""
app/models/task.py — OpsTask SQLAlchemy model
"""
import enum
import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Text, DateTime, Enum as PgEnum,
    ForeignKey, Integer,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class TaskPriority(str, enum.Enum):
    low    = "low"
    medium = "medium"
    high   = "high"
    urgent = "urgent"


class TaskStatus(str, enum.Enum):
    open        = "open"
    in_progress = "in_progress"
    completed   = "completed"
    cancelled   = "cancelled"


class Department(str, enum.Enum):
    front_desk   = "front_desk"
    housekeeping = "housekeeping"
    food_bev     = "food_bev"
    engineering  = "engineering"
    valet        = "valet"
    concierge    = "concierge"
    security     = "security"
    management   = "management"


class OpsTask(Base):
    __tablename__ = "ops_tasks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title       = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    department  = Column(PgEnum(Department), nullable=False, index=True)
    priority    = Column(PgEnum(TaskPriority), nullable=False, default=TaskPriority.medium)
    status      = Column(PgEnum(TaskStatus), nullable=False, default=TaskStatus.open, index=True)
    room_number = Column(String(20), nullable=True)
    assignee_id = Column(UUID(as_uuid=True), nullable=True)

    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # AI metadata
    ai_suggested   = Column(Integer, default=0)   # 1 = AI-triaged
    ai_routing_note = Column(Text, nullable=True)

    def __repr__(self):
        return f"<OpsTask id={self.id} title={self.title!r} status={self.status}>"
