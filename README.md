# Student ERP

A full-stack **Student ERP** web application for managing student records with secure JWT authentication. Built with React, Node.js, Express, and MySQL.

---

## Project Overview

Student ERP is a lightweight administrative system designed for schools and training institutes to manage student data through a modern web interface. Administrators log in with seeded credentials (no public registration), then create, view, update, and delete student records from a protected dashboard.

The application follows a classic three-tier architecture:

- **Frontend** — React SPA with protected routes and plain CSS
- **Backend** — RESTful Express API with JWT middleware
- **Database** — MySQL with parameterized queries

---

## Features

### Authentication
- JWT-based login and session persistence (`localStorage`)
- Protected routes on frontend and backend
- Admin user seeded via script (no public registration)
- Logout with token cleanup

### Student Management
- View all students in a responsive table
- Add new students via modal form
- Edit existing student records
- Delete students with confirmation dialog
- Client-side and server-side validation
- Loading, success, and error feedback

### Backend
- RESTful API with proper HTTP status codes
- Centralized error handling
- MySQL connection pooling
- bcrypt password hashing
- CORS configured for frontend origin

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite, React Router, Axios |
| Styling    | Plain CSS                           |
| Backend    | Node.js, Express                    |
| Database   | MySQL 8+                            |
| Auth       | JSON Web Tokens (JWT), bcrypt       |
| Dev Tools  | nodemon, dotenv                     |

---

## Folder Structure

```
StudentERP/
├── backend/
│   ├── scripts/
│   │   ├── runSchema.js          # Apply database schema
│   │   └── seedAdmin.js          # Seed default admin user
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js             # MySQL connection pool
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── studentController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── userModel.js
│   │   │   └── studentModel.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   └── studentRoutes.js
│   │   ├── utils/
│   │   │   └── jwt.js
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js          # Axios instance + JWT interceptor
│   │   │   ├── authApi.js
│   │   │   └── studentApi.js
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── Layout/
│   │   │   │   ├── Layout.jsx
│   │   │   │   └── Navbar.jsx
│   │   │   └── Students/
│   │   │       ├── StudentForm.jsx
│   │   │       └── StudentTable.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── StudentsPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── database/
│   ├── init.sql                  # Create database
│   └── schema.sql                # Create tables
│
├── .gitignore
└── README.md
```

---

## Installation Steps

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or higher
- [MySQL](https://dev.mysql.com/downloads/) 8 or higher (local installation)
- npm (included with Node.js)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/StudentERP.git
cd StudentERP
```

### 2. Create the MySQL database

Using MySQL CLI or Workbench, run:

```bash
mysql -u root -p < database/init.sql
```

### 3. Configure environment variables

**Backend:**

```bash
cd backend
cp .env.example .env    # Windows: copy .env.example .env
```

Edit `backend/.env` with your MySQL credentials and admin seed values.

**Frontend:**

```bash
cd ../frontend
cp .env.example .env    # Windows: copy .env.example .env
```

### 4. Install dependencies

```bash
cd ../backend
npm install

cd ../frontend
npm install
```

### 5. Apply database schema and seed admin

```bash
cd ../backend
npm run db:schema
npm run db:seed
```

### 6. Start development servers

**Terminal 1 — Backend (port 5000):**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173):**

```bash
cd frontend
npm run dev
```

### 7. Open the application

Visit **http://localhost:5173** and sign in with the admin credentials defined in `backend/.env`.

> **Tip:** Use `http://localhost:5173` (not `127.0.0.1`) to avoid CORS issues with the backend.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable           | Description                              | Example                          |
|--------------------|------------------------------------------|----------------------------------|
| `PORT`             | API server port                          | `5000`                           |
| `DB_HOST`          | MySQL host                               | `localhost`                      |
| `DB_USER`          | MySQL username                           | `root`                           |
| `DB_PASSWORD`      | MySQL password                           | `"your_password"`                |
| `DB_NAME`          | Database name                            | `student_erp`                    |
| `JWT_SECRET`       | Secret key for signing tokens            | `long_random_secret_string`      |
| `JWT_EXPIRES_IN`   | Token expiry duration                    | `7d`                             |
| `FRONTEND_URL`     | Allowed CORS origin                      | `http://localhost:5173`          |
| `ADMIN_EMAIL`      | Email for seeded admin user              | `admin@studenterp.com`           |
| `ADMIN_PASSWORD`   | Password for seeded admin user           | `change_this_admin_password`     |

> Quote passwords containing special characters (e.g. `"root@1234"`) in `.env` files.

### Frontend (`frontend/.env`)

| Variable        | Description              | Example                        |
|-----------------|--------------------------|--------------------------------|
| `VITE_API_URL`  | Backend API base URL     | `http://localhost:5000/api`    |

---

## API Endpoints

Base URL: `http://localhost:5000`

### Health

| Method | Endpoint        | Auth | Description                |
|--------|-----------------|------|----------------------------|
| GET    | `/`             | No   | API welcome message        |
| GET    | `/api/health`   | No   | Server and DB health check |

### Authentication

| Method | Endpoint           | Auth | Description              |
|--------|--------------------|------|--------------------------|
| POST   | `/api/auth/login`  | No   | Login with email/password |
| GET    | `/api/auth/me`     | Yes  | Get current user profile  |

**Login request body:**

```json
{
  "email": "admin@studenterp.com",
  "password": "your_admin_password"
}
```

### Students (JWT required)

| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| GET    | `/api/students`        | List all students    |
| GET    | `/api/students/:id`    | Get student by ID    |
| POST   | `/api/students`        | Create a student     |
| PUT    | `/api/students/:id`    | Update a student     |
| DELETE | `/api/students/:id`    | Delete a student     |

**Required fields:** `student_id`, `name`, `course`, `year`  
**Optional fields:** `email`, `phone`

**Example create request:**

```json
{
  "student_id": "STU-001",
  "name": "John Doe",
  "email": "john@example.com",
  "course": "Computer Science",
  "year": 2,
  "phone": "9876543210"
}
```

**Authorization header (protected routes):**

```
Authorization: Bearer <your_jwt_token>
```

---

## Database Schema

### `users`

| Column          | Type         | Notes                    |
|-----------------|--------------|--------------------------|
| `id`            | INT          | Primary key              |
| `email`         | VARCHAR(150) | Unique, login identifier |
| `password_hash` | VARCHAR(255) | bcrypt hash            |
| `role`          | ENUM         | `admin` or `staff`       |

### `students`

| Column       | Type         | Notes              |
|--------------|--------------|--------------------|
| `id`         | INT          | Primary key        |
| `student_id` | VARCHAR(50)  | Unique external ID |
| `name`       | VARCHAR(100) | Full name          |
| `email`      | VARCHAR(150) | Unique, optional   |
| `course`     | VARCHAR(100) | Course name        |
| `year`       | INT          | Academic year      |
| `phone`      | VARCHAR(20)  | Optional           |

---

## Screenshots

> Add screenshots to a `docs/screenshots/` folder and update the paths below.

| Page                  | Preview |
|-----------------------|---------|
| Login                 | ![Login Page](docs/screenshots/login.png) |
| Dashboard             | ![Dashboard](docs/screenshots/dashboard.png) |
| Student Management    | ![Student Management](docs/screenshots/students.png) |
| Add / Edit Student    | ![Student Form](docs/screenshots/student-form.png) |

**Suggested capture steps:**

1. Start both backend and frontend servers.
2. Log in as admin.
3. Screenshot the Dashboard, Student Management table, and Add Student modal.
4. Save images to `docs/screenshots/` and commit them to the repository.

---

## NPM Scripts

### Backend

| Command            | Description                    |
|--------------------|--------------------------------|
| `npm run dev`      | Start server with nodemon      |
| `npm start`        | Start server (production)      |
| `npm run db:schema`| Apply `database/schema.sql`    |
| `npm run db:seed`  | Seed admin user                |

### Frontend

| Command            | Description                    |
|--------------------|--------------------------------|
| `npm run dev`      | Start Vite dev server          |
| `npm run build`    | Build for production           |
| `npm run preview`  | Preview production build       |

---

## Future Enhancements

- [ ] Search and filter students by name, course, or year
- [ ] Pagination for large student lists
- [ ] Role-based access control (admin vs staff permissions)
- [ ] Export students to CSV / PDF
- [ ] Profile photo upload
- [ ] Email notifications
- [ ] Audit log for create/update/delete actions
- [ ] Docker Compose setup for one-command deployment
- [ ] Unit and integration tests (Jest, Supertest, React Testing Library)
- [ ] UI polish with responsive design improvements
- [ ] Password reset flow for admin users
- [ ] Dark mode theme

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `database is not connected` | Check MySQL is running; verify `DB_PASSWORD` in `.env`; restart backend after editing `.env` |
| `EADDRINUSE` on port 5000 | Stop the existing Node process using port 5000 |
| Login fails from browser | Open frontend at `http://localhost:5173` (not `127.0.0.1`) |
| `404` on `/api/students` | Restart backend to load latest routes |
| `401` on student routes | Log in again; ensure JWT is sent in `Authorization` header |

---

## License

This project is open source and available under the [ISC License](backend/package.json).

---

## Author

Built as a full-stack learning project using React, Node.js, Express, MySQL, and JWT authentication.
