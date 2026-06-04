# DAB Enterprise LTD — HRMS (MySQL Version)

Human Resource Management System for DAB Enterprise LTD, Kigali, Rwanda.

## Tech Stack
- **Backend:** Node.js + Express.js
- **Database:** MySQL (mysql2 driver)
- **Frontend:** React.js (Create React App)
- **Auth:** JWT + bcrypt

## Project Structure
```
hrms-mysql/
├── backend/
│   ├── config/db.js          # MySQL connection pool
│   ├── controllers/          # Business logic
│   ├── middleware/auth.js    # JWT middleware
│   ├── routes/               # Express routes
│   ├── schema.sql            # ⭐ DB schema + mock data
│   ├── server.js             # Entry point
│   └── .env.example          # Environment variables template
└── frontend/
    └── src/
        ├── context/AuthContext.js
        ├── pages/            # Dashboard, Employees, Departments, Positions
        └── components/Layout.jsx
```

## Setup Instructions

### 1. Database Setup
```bash
# Import schema and mock data
mysql -u root -p < backend/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # Fill in your DB credentials
npm install
npm run dev                 # Runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm start                   # Runs on http://localhost:3000
```

## Demo Login
| Username | Password     | Role     |
|----------|-------------|----------|
| admin    | password123 | Admin    |
| jean.h   | password123 | HR       |
| alice.u  | password123 | Employee |

## API Endpoints
| Method | Route                  | Description          |
|--------|------------------------|----------------------|
| POST   | /api/auth/login        | Login                |
| GET    | /api/auth/me           | Current user         |
| GET    | /api/employees         | List employees       |
| POST   | /api/employees         | Create employee      |
| PUT    | /api/employees/:id     | Update employee      |
| DELETE | /api/employees/:id     | Delete employee      |
| GET    | /api/employees/stats   | Dashboard stats      |
| GET    | /api/departments       | List departments     |
| POST   | /api/departments       | Create department    |
| GET    | /api/positions         | List positions       |
| POST   | /api/positions         | Create position      |

## Entities (ERD)
- **Employee** → belongs to Department (many-to-one)
- **Employee** → has one Position (one-to-one)
- **User** → is an Employee (one-to-one, extends Employee)
- **Department** → has many Employees (one-to-many)
