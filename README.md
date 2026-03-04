# HRMS Lite (Full-Stack)

Lightweight HRMS app to manage **employees** and **daily attendance** (single admin, no auth).

## Tech stack

- **Frontend**: React + TypeScript + Vite + Tailwind
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (Atlas) via `MONGO_URI` / `MONGO_DB`

## Architecture (MVC)

The project follows a strict **Model-View-Controller** pattern for the backend:
- **Model**: `backend/app/schemas.py` defines data structures, types, and validation logic.
- **View (Router)**: `backend/app/main.py` serves as the entry point, handling HTTP routing, exception mapping, and middleware.
- **Controller (Service)**: `backend/app/crud.py` contains all the business logic, complex data transformations, and direct database queries via the Motor driver.

## Folder Structure

```text
.
├── backend/
│   ├── app/                # Main application package
│   │   ├── crud.py         # Business logic (Controller)
│   │   ├── main.py         # API Routing & Exception Handlers (View)
│   │   ├── mongo.py        # DB connection factory
│   │   └── schemas.py      # Pydantic models (Model)
│   ├── tests/              # Unit and Integration tests
│   │   └── test_api.py     # API endpoint test suite
│   ├── Dockerfile          # Backend containerization
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Environment secrets (ignored by git)
├── frontend/
│   ├── src/
│   │   ├── components/     # Atomic UI components (Buttons, Cards, etc.)
│   │   ├── pages/          # View-level page components
│   │   └── lib/            # API client and utilities
│   ├── Dockerfile          # Frontend containerization
│   └── package.json        # Frontend dependencies
└── README.md
```

## Local Setup

### Backend (FastAPI)
From the project root:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- API health: `GET /health`
- Swagger Docs: `http://localhost:8000/docs`

### Frontend (React)
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## API Documentation

| Method | Endpoint | Description | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Check service & DB status | 200 OK | - |
| `GET` | `/employees` | List all employees (newest first) | 200 OK | - |
| `POST` | `/employees` | Create new employee | 201 Created | 409 (Email/ID Duplicate), 422 (Validation) |
| `DELETE` | `/employees/{id}` | Delete employee & their attendance record | 200 OK | 404 (Not Found) |
| `POST` | `/attendance` | Mark/Update attendance for a specific date | 200 OK | 404 (Emp Not Found), 422 (Validation) |
| `GET` | `/employees/{id}/attendance` | Get attendance history (optional date range) | 200 OK | 400 (Invalid range), 404 (Emp Not Found) |
| `GET` | `/dashboard/summary` | Get today's attendance stats | 200 OK | - |

## Testing Suite

The project includes an automated test suite verifying core business flows. Run tests with:
```bash
cd backend
source .venv/bin/activate
export PYTHONPATH=$PYTHONPATH:.
pytest
```

**Coverage Includes:**
1.  **Health Check**: Verifies API connectivity.
2.  **Employee Lifecycle**: Tests Create -> List -> Mark Attendance -> View Record -> Delete flow.
3.  **Validation Logic**: Verifies that invalid emails or missing fields return 422 errors.
4.  **Duplicate Protection**: Verifies that 409 Conflict is returned for existing IDs/Emails.
5.  **Integrity Checks**: Verifies that attendance cannot be marked for non-existent employees.

## Maintenance & Cleanup

To remove local caches and temporary build files:
```bash
# Remove Python caches
find . -type d -name "__pycache__" -exec rm -rf {} +
find . -type d -name ".pytest_cache" -exec rm -rf {} +

# Remove Node caches
rm -rf frontend/node_modules
rm -rf frontend/dist

# Remove local venv
rm -rf backend/.venv
```

## Deployment Notes (Vercel)

This project is optimized for deployment on **Vercel**.

### Backend Deployment (Vercel)
1. Import the `backend/` folder as a new project in Vercel.
2. Vercel will auto-detect the Python runtime via `vercel.json`.
3. Set the following **Environment Variables** in Vercel:
   - `MONGO_URI`: Your MongoDB Atlas connection string.
   - `MONGO_DB`: `hrms_lite_db`
   - `CORS_ORIGINS`: `*` (or your frontend URL).

### Frontend Deployment (Vercel)
1. Import the `frontend/` folder as a new project in Vercel.
2. Framework Preset: `Vite`.
3. Set the following **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL`: The URL of your deployed backend.
4. The `vercel.json` in the frontend ensures that the Single Page Application (SPA) routing works correctly.
