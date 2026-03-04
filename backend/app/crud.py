from __future__ import annotations
from datetime import datetime, date, timezone
from typing import Any
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from fastapi import HTTPException
from .schemas import EmployeeCreate, AttendanceUpsert

def utcnow() -> datetime:
    return datetime.now(timezone.utc)

EMPLOYEE_NOT_FOUND = "Employee not found."

async def get_all_employees(db: Any):
    return await db.employees.find({}, {"_id": 0}).sort("created_at", -1).to_list(None)

async def create_new_employee(db: Any, payload: EmployeeCreate):
    doc = {
        "employee_id": payload.employee_id.strip(),
        "full_name": payload.full_name.strip(),
        "email": payload.email.strip().lower(),
        "department": payload.department.strip(),
        "created_at": utcnow(),
    }
    try:
        await db.employees.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="Duplicate employee_id or email.") from None
    return {k: v for k, v in doc.items() if k != "_id"}

async def remove_employee(db: Any, employee_id: str):
    res = await db.employees.delete_one({"employee_id": employee_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail=EMPLOYEE_NOT_FOUND)
    await db.attendance.delete_many({"employee_id": employee_id})
    return {"deleted": True}

async def mark_attendance(db: Any, payload: AttendanceUpsert):
    employee_id = payload.employee_id.strip()
    date_iso = payload.date.isoformat()

    emp = await db.employees.find_one({"employee_id": employee_id}, {"_id": 1})
    if not emp:
        raise HTTPException(status_code=404, detail=EMPLOYEE_NOT_FOUND)

    updated = await db.attendance.find_one_and_update(
        {"employee_id": employee_id, "date": date_iso},
        {
            "$set": {"status": payload.status, "updated_at": utcnow()},
            "$setOnInsert": {"employee_id": employee_id, "date": date_iso},
        },
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )

    return {
        "id": str(updated["_id"]),
        "employee_id": updated["employee_id"],
        "date": updated["date"],
        "status": updated["status"],
        "updated_at": updated["updated_at"],
    }

async def get_attendance_history(db: Any, employee_id: str, from_date: date | None, to_date: date | None):
    emp = await db.employees.find_one({"employee_id": employee_id}, {"_id": 1})
    if not emp:
        raise HTTPException(status_code=404, detail=EMPLOYEE_NOT_FOUND)

    if from_date and to_date and from_date > to_date:
        raise HTTPException(status_code=400, detail="from_date must be <= to_date.")

    q: dict[str, Any] = {"employee_id": employee_id}
    if from_date or to_date:
        q["date"] = {}
        if from_date:
            q["date"]["$gte"] = from_date.isoformat()
        if to_date:
            q["date"]["$lte"] = to_date.isoformat()

    docs = await db.attendance.find(q).sort("date", -1).to_list(None)
    return [
        {
            "id": str(d["_id"]),
            "employee_id": d["employee_id"],
            "date": d["date"],
            "status": d["status"],
            "updated_at": d["updated_at"],
        }
        for d in docs
    ]

async def get_dashboard_data(db: Any):
    today = date.today()
    today_iso = today.isoformat()

    employees_total = await db.employees.count_documents({})
    marked = await db.attendance.count_documents({"date": today_iso})
    present = await db.attendance.count_documents({"date": today_iso, "status": "Present"})
    absent = await db.attendance.count_documents({"date": today_iso, "status": "Absent"})

    return {
        "date": today,
        "employees_total": int(employees_total),
        "attendance_today_marked": int(marked),
        "attendance_today_present": int(present),
        "attendance_today_absent": int(absent),
    }
