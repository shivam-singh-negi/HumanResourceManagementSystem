# 🏢 HRMS Lite - Human Resource Management System

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

---

### 🌐 Live Deployment
- **Frontend**: [https://hrms-frontend-site.vercel.app/](https://hrms-frontend-site.vercel.app/)
- **Backend API**: [https://hrms-backend-jade.vercel.app/](https://hrms-backend-jade.vercel.app/)
- **API Documentation**: [https://hrms-backend-jade.vercel.app/docs](https://hrms-backend-jade.vercel.app/docs)

---

HRMS Lite is a modern, lightweight, and efficient **Human Resource Management System** designed for small teams. It simplifies employee record management and streamlines daily attendance tracking through a clean, intuitive interface.

## 🚀 Key Features

- **👥 Employee Management**: Effortlessly onboard new employees, view comprehensive lists, and manage records.
- **📅 Attendance Tracking**: Mark and update daily attendance with support for historical record lookups.
- **📊 Real-time Dashboard**: Get instant insights with daily attendance statistics and summaries.
- **🎨 Modern UI/UX**: Responsive design built with React 19 and Tailwind CSS v4, featuring glassmorphism and smooth transitions.
- **🏗️ Robust Architecture**: Backend powered by FastAPI following a strict MVC pattern for scalability and maintainability.
- **☁️ Cloud Ready**: Fully optimized for deployment on Vercel with MongoDB Atlas integration.

---

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI (Python 3.10+)
- **Database**: MongoDB (Motor Async Driver)
- **Deployment**: Vercel (Frontend & Backend)

---

## 📋 Prerequisites

Before you start, ensure you have the following installed:
- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local instance or [Atlas](https://www.mongodb.com/cloud/atlas) URI)
- Git

---

## 💻 Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/shivam-singh-negi/Human-Resource-Management-System.git
cd Human-Resource-Management-System
```

### 2. Backend Setup (FastAPI)
Navigate to the backend directory and set up your environment:

```bash
cd backend

# Create Virtual Environment
# Windows:
python -m venv venv
# Unix/macOS:
python3 -m venv venv

# Activate Virtual Environment
# Windows:
.\venv\Scripts\activate
# Unix/macOS:
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt

# Configure Environment Variables
copy .env.example .env  # Windows
# cp .env.example .env  # Unix/macOS
```

> [!IMPORTANT]
> Edit the `.env` file and provide your `MONGO_URI` and `MONGO_DB` name.

**Start the Backend Server:**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- **API Health**: [http://localhost:8000/health](http://localhost:8000/health)
- **Interactive Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### 3. Frontend Setup (React)
Open a new terminal window:

```bash
cd frontend

# Install Dependencies
npm install

# Configure Environment Variables
copy .env.example .env.local  # Windows
# cp .env.example .env.local  # Unix/macOS
```

**Start the Development Server:**
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🏛️ Project Structure (MVC)

```text
.
├── backend/
│   ├── app/                # Main application (Controller/Model/View)
│   │   ├── crud.py         # Controller: Business logic & DB queries
│   │   ├── main.py         # View: API Routing & Exception Handlers
│   │   ├── mongo.py        # Connection Factory
│   │   └── schemas.py      # Model: Pydantic data validation
│   ├── tests/              # Test suite (pytest)
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Secrets
├── frontend/
│   ├── src/
│   │   ├── components/     # UI Components
│   │   ├── pages/          # Page Views (Dashboard, Attendance, Employees)
│   │   └── lib/            # Utilities & API Client
│   └── package.json        # Frontend dependencies
└── README.md
```

---

## 🧪 Testing

The backend includes a comprehensive automated test suite.

```bash
cd backend
# Ensure venv is active
set PYTHONPATH=.
pytest
```

---

## 🌐 Deployment (Vercel)

1. **Database**: Create a cluster on MongoDB Atlas and get your connection string.
2. **Backend**: 
   - Connect your repo to Vercel.
   - Set Build Command to `pip install -r requirements.txt`.
   - Add Environment Variables: `MONGO_URI`, `MONGO_DB`.
3. **Frontend**:
   - Set Framework Preset to `Vite`.
   - Add Environment Variable: `VITE_API_BASE_URL` (pointing to your backend URL).

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
Created with ❤️ by Shivam Singh Negi

