from __future__ import annotations
import os
from datetime import date
from typing import Annotated, Any
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Path, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from .mongo import mongo_db
from .schemas import (
    AttendanceOut,
    AttendanceUpsert,
    DashboardSummaryOut,
    EmployeeCreate,
    EmployeeOut,
)
from . import crud

load_dotenv()

def _cors_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", "").strip()
    if raw == "*":
        return ["*"]
    if raw:
        return [o.strip() for o in raw.split(",") if o.strip()]
    return ["http://localhost:5173", "http://127.0.0.1:5173"]

def get_db():
    return mongo_db()

DB = Annotated[Any, Depends(get_db)]

@asynccontextmanager
async def lifespan(app: FastAPI):
    db = mongo_db()
    # Ensure indexes are created on startup
    await db.employees.create_index("employee_id", unique=True)
    await db.employees.create_index("email", unique=True)
    await db.attendance.create_index([("employee_id", 1), ("date", 1)], unique=True)
    await db.attendance.create_index("employee_id")
    await db.attendance.create_index("date")
    yield

app = FastAPI(title="HRMS Lite API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError):
    error_details = []
    for err in exc.errors():
        loc = err.get("loc")
        field = str(loc[-1]) if loc else "field"
        msg = err.get("msg")
        if "value is not a valid email address" in msg:
            msg = "please enter a valid email address"
        elif "at least 1 characters" in msg:
            msg = "this field cannot be empty"
        error_details.append(f"{field.replace('_', ' ').capitalize()}: {msg}")

    return JSONResponse(
        status_code=422,
        content={"message": "; ".join(error_details) if error_details else "Validation error"},
    )

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

@app.get("/employees", response_model=list[EmployeeOut])
async def list_employees(db: DB):
    return await crud.get_all_employees(db)

@app.post("/employees", response_model=EmployeeOut, status_code=201)
async def create_employee(payload: EmployeeCreate, db: DB):
    return await crud.create_new_employee(db, payload)

@app.delete("/employees/{employee_id}")
async def delete_employee(
    employee_id: Annotated[str, Path(min_length=1, max_length=64)],
    db: DB,
):
    return await crud.remove_employee(db, employee_id)

@app.post("/attendance", response_model=AttendanceOut)
async def upsert_attendance(payload: AttendanceUpsert, db: DB):
    return await crud.mark_attendance(db, payload)

@app.get("/employees/{employee_id}/attendance", response_model=list[AttendanceOut])
async def list_attendance(
    employee_id: Annotated[str, Path(min_length=1, max_length=64)],
    db: DB,
    from_date: Annotated[date | None, Query()] = None,
    to_date: Annotated[date | None, Query()] = None,
):
    return await crud.get_attendance_history(db, employee_id, from_date, to_date)

@app.get("/dashboard/summary", response_model=DashboardSummaryOut)
async def dashboard_summary(db: DB):
    data = await crud.get_dashboard_data(db)
    return DashboardSummaryOut(**data)

@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail},
    )
