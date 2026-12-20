# City Complaint & Service Request Platform

A full-stack web application where citizens report city problems (broken roads, water shortage, garbage, power issues) and administrators review, prioritize and resolve them.

## Live Links

- Frontend: https://city-complaint-platform-kappa.vercel.app
- Backend API: https://city-complaint-api.vercel.app (Swagger docs at `/docs`)
- GitHub: https://github.com/partho1602/city-complaint-platform
## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| Normal User | `user@example.com` | `User@123` |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Tailwind CSS, DaisyUI, React Icons, React Hot Toast, Axios |
| Backend | FastAPI, SQLAlchemy, Pydantic, JWT (python-jose), bcrypt |
| Database | MySQL |

## Implemented Features

**Authentication and Authorization**
- User signup and login with JWT and bcrypt hashed passwords
- Forgot password and reset password (token based, demo mode without email service)
- Protected routes with separate Admin and User access
- Token expiry handling (automatic logout) and a token refresh endpoint
- Role based UI (different navigation and pages for admin and user)

**Complaint Management**
- Create, view, edit and delete complaints
- Owners can edit or delete only while the complaint is pending
- Complaint details page with status, priority, location, optional image link and admin remark

**Admin Features**
- Admin dashboard with statistics and status breakdown
- View all complaints from all users
- Update complaint status, priority and add a remark
- Category management (create, edit, delete)

**Data Listing**
- Search by title or complaint ID
- Filter by category, status, priority and date range
- Sorting (newest, oldest, title, priority)
- Pagination with selectable page size

**User Experience**
- Frontend and backend form validation
- Success and error toast messages
- Delete confirmation modal
- Loading, error and empty states
- Responsive design for mobile, tablet and desktop
- Navbar, Footer and clean reusable component structure

## Project Structure

```
backend/
  app/
    main.py, config.py, database.py, models.py, schemas.py, security.py
    routers/ (auth.py, categories.py, complaints.py)
  seed.py
  requirements.txt
frontend/
  src/
    api/, components/, context/, pages/, utils/
```

## Run Locally

### Backend

```bash
cd backend
python -m venv venv
source venv/Scripts/activate        # Windows Git Bash (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
```

1. Create a MySQL database named `city_complaint_db`
2. Copy `.env.example` to `.env` and fill in your database password and secret key
3. Create tables and demo data, then start the server:

```bash
python seed.py
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Copy `.env.example` to `.env` if the API runs on a different address. App: http://localhost:5173

## Main API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup`, `/auth/login` | Public |
| POST | `/auth/forgot-password`, `/auth/reset-password` | Public |
| POST | `/auth/refresh` | Logged in |
| GET | `/auth/me` | Logged in |
| GET | `/categories` | Logged in |
| POST, PUT, DELETE | `/categories` | Admin |
| POST, GET | `/complaints` | Logged in |
| GET, PUT, DELETE | `/complaints/{id}` | Owner or Admin |
| PATCH | `/complaints/{id}/status` | Admin |
| GET | `/complaints/stats` | Admin |

`GET /complaints` supports: `search`, `category_id`, `status`, `priority`, `date_from`, `date_to`, `sort`, `page`, `page_size`.