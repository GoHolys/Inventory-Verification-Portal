# 📦 Inventory Verification Portal

A full-stack web application for uploading and validating inventory files against business rules. Built with React, FastAPI, and PostgreSQL.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.10+-green.svg)
![Node](https://img.shields.io/badge/node-18+-green.svg)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **User Authentication** | Secure JWT-based login and registration |
| **Client Management** | Create, view, and delete clients |
| **File Upload** | Drag-and-drop CSV/Excel file uploads |
| **Automated Validation** | 4 business rule checks on inventory data |
| **Detailed Reports** | Visual pass/fail reports with sample items |
| **Upload History** | Browse past uploads with filtering and pagination |

### Validation Rules

1. **Required Columns** - Ensures all necessary columns exist
2. **Police Hold Items** - Flags items held by police
3. **Missing Items** - Detects items marked as missing
4. **Cost vs Price** - Flags pricing anomalies

---

## 🛠 Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy 2.0** - Async ORM for database operations
- **PostgreSQL** - Relational database
- **Pydantic** - Data validation
- **JWT** - Token-based authentication

### Frontend
- **React 19** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool
- **TailwindCSS 4** - Styling
- **TanStack Query** - Server state management
- **Zustand** - Client state management

---

## 📌 Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| Python | 3.10+ | `python --version` |
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| PostgreSQL | 14+ | `psql --version` |

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd project-2
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install
```

---

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Database Configuration
DATABASE_URL=postgresql+asyncpg://username:password@host:port/database

# JWT Authentication
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

#### Database URL Examples

**Local PostgreSQL:**
```
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/inventory_portal
```

**Aiven Cloud PostgreSQL:**
```
DATABASE_URL=postgresql+asyncpg://user:password@host.aivencloud.com:15255/defaultdb?ssl=require
```

> ⚠️ **Important:** Use a strong, unique `SECRET_KEY` in production!

---

## 🏃 Running the Application

### Start the Backend

```bash
cd backend

# Activate virtual environment if not already active
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Start the server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The backend will be available at: **http://localhost:8000**

### Start the Frontend

Open a new terminal:

```bash
cd frontend

# Start the development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

---

## 📖 Usage Guide

### 1. Register an Account
- Navigate to http://localhost:5173
- Click "Sign up" to create a new account
- Enter your email and password

### 2. Create a Client
- Go to the **Clients** page from the sidebar
- Enter a client name and click "Create Client"

### 3. Upload an Inventory File
- Go to the **Upload** page
- Select a client from the dropdown
- Drag and drop your CSV or Excel file (or click to browse)
- Click "Upload & Validate"

### 4. View Results
- After upload, you'll be redirected to the validation report
- Review pass/fail status for each rule
- Expand failed rules to see sample problematic items

### 5. Browse History
- Go to the **History** page to see all past uploads
- Filter by client if needed
- Click "View Report" to revisit any validation report

---

## 📚 API Documentation

Once the backend is running, access the interactive API documentation:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get token |
| GET | `/api/clients` | List all clients |
| POST | `/api/clients` | Create a client |
| GET | `/api/uploads` | List all uploads |
| POST | `/api/uploads` | Upload and validate file |
| GET | `/api/uploads/{id}/report` | Get validation report |

---

## 📁 Project Structure

```
project-2/
├── backend/
│   ├── app/
│   │   ├── api/           # API route handlers
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   ├── config.py      # Settings management
│   │   ├── database.py    # Database connection
│   │   └── main.py        # FastAPI app entry
│   ├── alembic/           # Database migrations
│   ├── requirements.txt   # Python dependencies
│   └── .env.example       # Environment template
│
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   ├── schemas/       # Zod validation schemas
│   │   ├── stores/        # Zustand stores
│   │   ├── lib/           # Utilities
│   │   └── App.tsx        # Root component
│   ├── package.json       # Node dependencies
│   └── vite.config.ts     # Vite configuration
│
└── README.md              # This file
```

---

## 🔧 Troubleshooting

### Common Issues

#### "Module not found" errors (Backend)

```bash
# Ensure virtual environment is activated
# Windows:
venv\Scripts\activate
# Then reinstall:
pip install -r requirements.txt
```

#### Database connection errors

1. Verify PostgreSQL is running
2. Check your `DATABASE_URL` in `.env`
3. For cloud databases, ensure SSL is configured correctly

#### Frontend not connecting to backend

1. Ensure backend is running on port 8000
2. Check that Vite proxy is configured in `vite.config.ts`
3. Clear browser cache and refresh

#### "email-validator not installed" error

```bash
pip install email-validator pydantic[email]
```

#### Tables not being created

The app auto-creates tables on startup. If issues persist:
1. Check database connection
2. Verify the user has CREATE TABLE permissions
3. Check the terminal for SQLAlchemy errors

---

## 📄 License

This project is licensed under the MIT License.

---

## 🤝 Support

If you encounter any issues or have questions, please open an issue in the repository.
