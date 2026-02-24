"""
app/routers/tasks.py — CRUD + AI triage for OpsTask
"""
from __future__ import annotations
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.task import OpsTask, TaskStatus, Department
from app.routers.auth import get_current_user, TokenData
from app.schemas.task import TaskCreate, TaskOut, TaskUpdate

router = APIRouter()


@router.get("/", response_model=List[TaskOut])
async def list_tasks(
    department: Optional[Department] = Query(None),
    task_status: Optional[TaskStatus] = Query(None, alias="status"),
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    _user: TokenData = Depends(get_current_user),
):
    stmt = select(OpsTask).order_by(OpsTask.created_at.desc()).limit(limit).offset(offset)
    if department:
        stmt = stmt.where(OpsTask.department == department)
    if task_status:
        stmt = stmt.where(OpsTask.status == task_status)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.post("/", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
async def create_task(
    payload: TaskCreate,
    db: AsyncSession = Depends(get_db),
    _user: TokenData = Depends(get_current_user),
):
    task = OpsTask(**payload.model_dump())
    db.add(task)
    await db.flush()
    await db.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskOut)
async def get_task(
    task_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: TokenData = Depends(get_current_user),
):
    task = await db.get(OpsTask, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.patch("/{task_id}", response_model=TaskOut)
async def update_task(
    task_id: uuid.UUID,
    payload: TaskUpdate,
    db: AsyncSession = Depends(get_db),
    _user: TokenData = Depends(get_current_user),
):
    task = await db.get(OpsTask, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    await db.flush()
    await db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: TokenData = Depends(get_current_user),
):
    task = await db.get(OpsTask, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    await db.delete(task)
