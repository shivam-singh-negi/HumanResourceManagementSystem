from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


AttendanceStatus = Literal["Present", "Absent"]


class EmployeeCreate(BaseModel):
    employee_id: str = Field(min_length=1, max_length=64)
    full_name: str = Field(min_length=1, max_length=200)
    email: EmailStr
    department: str = Field(min_length=1, max_length=120)


class EmployeeOut(BaseModel):
    employee_id: str
    full_name: str
    email: EmailStr
    department: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AttendanceUpsert(BaseModel):
    employee_id: str = Field(min_length=1, max_length=64)
    date: date
    status: AttendanceStatus


class AttendanceOut(BaseModel):
    id: str
    employee_id: str
    date: date
    status: AttendanceStatus
    updated_at: datetime

    model_config = {"from_attributes": True}


class DashboardSummaryOut(BaseModel):
    date: date
    employees_total: int
    attendance_today_marked: int
    attendance_today_present: int
    attendance_today_absent: int

