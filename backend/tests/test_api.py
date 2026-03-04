import pytest
import os
from httpx import AsyncClient, ASGITransport
from backend.app.main import app
from backend.app import mongo

@pytest.fixture(autouse=True)
def clear_mongo_globals():
    # Force fresh connection for each test to avoid closed loop issues
    mongo._client = None
    mongo._db = None

@pytest.fixture(scope="session")
def anyio_backend():
    return "asyncio"

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

@pytest.mark.asyncio
async def test_employee_lifecycle():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # 1. Create Employee
        unique_id = f"TEST-{os.getpid()}"
        emp_data = {
            "employee_id": unique_id,
            "full_name": "Test Runner",
            "email": f"test_{os.getpid()}@example.com",
            "department": "QA"
        }
        create_res = await ac.post("/employees", json=emp_data)
        assert create_res.status_code == 201
        
        # 2. List and Verify
        list_res = await ac.get("/employees")
        assert any(e["employee_id"] == unique_id for e in list_res.json())

        # 3. Mark Attendance
        att_data = {
            "employee_id": unique_id,
            "date": "2026-03-04",
            "status": "Present"
        }
        att_res = await ac.post("/attendance", json=att_data)
        assert att_res.status_code == 200
        assert att_res.json()["status"] == "Present"

        # 4. View Attendance
        view_res = await ac.get(f"/employees/{unique_id}/attendance")
        assert view_res.status_code == 200
        assert len(view_res.json()) >= 1
        assert view_res.json()[0]["status"] == "Present"

        # 5. Delete Employee
        del_res = await ac.delete(f"/employees/{unique_id}")
        assert del_res.status_code == 200
        
        # 6. Verify Deletion
        list_res_after = await ac.get("/employees")
        assert not any(e["employee_id"] == unique_id for e in list_res_after.json())

@pytest.mark.asyncio
async def test_validation_errors():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Invalid Email
        invalid_data = {
            "employee_id": "VAL-1",
            "full_name": "Validation Test",
            "email": "not-an-email",
            "department": "Engineering"
        }
        res = await ac.post("/employees", json=invalid_data)
        assert res.status_code == 422
        assert "Email" in res.json()["message"]

        # Missing Field
        missing_data = {
            "employee_id": "VAL-2",
            "full_name": "Validation Test",
            "email": "val@test.com"
        }
        res = await ac.post("/employees", json=missing_data)
        assert res.status_code == 422

@pytest.mark.asyncio
async def test_duplicate_employee_error():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        unique_id = f"DUP-{os.getpid()}"
        emp_data = {
            "employee_id": unique_id,
            "full_name": "Duplicate Test",
            "email": f"dup_{os.getpid()}@test.com",
            "department": "HR"
        }
        await ac.post("/employees", json=emp_data)
        res2 = await ac.post("/employees", json=emp_data)
        assert res2.status_code == 409
        assert "Duplicate" in res2.json()["message"]

@pytest.mark.asyncio
async def test_attendance_non_existent_employee():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        att_data = {
            "employee_id": "NON-EXISTENT",
            "date": "2026-03-04",
            "status": "Present"
        }
        res = await ac.post("/attendance", json=att_data)
        assert res.status_code == 404
        assert "not found" in res.json()["message"].lower()
