# TalentDesk – HR Management System

TalentDesk is a web-based Human Resource Management System (HRMS) designed to help organizations manage their recruitment and hiring operations from a centralized dashboard.

It provides tools for managing companies, job openings, applicants, interviews, users, and website enquiries through a role-based interface.

## Features

- **Dashboard:** Centralized overview of recruitment activities.
- **Company Management:** Manage company information and assignments.
- **Job Management:** Create and manage job openings.
- **Applicant Management:** Maintain applicant records and recruitment information.
- **Interview Management:** Organize and manage interview schedules.
- **User Management:** Manage system users and company-level roles.
- **Enquiry Management:** Receive and manage enquiries submitted through the NBMC website.
- **Authentication:** Secure login using JWT-based authentication.
- **Role-Based Access Control:** Different permissions for Super Admin, Admin, HR, and Interviewer roles.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- PostgreSQL
- Alembic
- JWT Authentication

### Deployment
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** PostgreSQL
- 
## Getting Started

Follow these instructions to run TalentDesk locally.

### Prerequisites

Make sure you have installed:

- Python 3.11 or compatible project-supported version
- Poetry
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AyushSharma51/TalentDesk.git
cd TalentDesk
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Install dependencies:

```bash
poetry install
```

Create a `.env` file in the Backend directory and configure the required environment variables.

Example:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET_KEY=your_secret_key
```

Additional environment variables may be required depending on the enabled integrations and application configuration.

Run database migrations:

```bash
poetry run alembic upgrade head
```

Start the FastAPI server:

```bash
poetry run uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal, usually:

```text
http://localhost:5173
```

## Authentication and Authorization

TalentDesk uses JWT-based authentication to secure API endpoints.

The application supports the following roles:

| Role | Description |
|---|---|
| Super Admin | System-wide administrative access |
| Admin | Administrative access within assigned companies |
| HR | HR and recruitment operations within assigned companies |
| Interviewer | Interview-related access |

Company-level roles are associated with user-company assignments.

Access to protected resources is controlled by backend authorization dependencies.

## API Documentation

FastAPI automatically generates interactive API documentation.

Once the backend is running, visit:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Deployment

The application is deployed using separate frontend and backend services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | PostgreSQL |

### Frontend Environment Variable

Configure the production API URL in Vercel:

```env
VITE_API_BASE_URL=https://your-backend-domain
```

### Backend Environment Variables

Configure the database connection string, JWT secret, and other required settings in the backend hosting environment.

**Important:** Never commit `.env` files, database credentials, JWT secrets, or API keys to GitHub.

## Development Workflow

For local development:

1. Start the PostgreSQL database.
2. Start the FastAPI backend.
3. Start the React frontend.
4. Access the frontend through the local Vite URL.
5. Use the FastAPI Swagger documentation to inspect and test API endpoints.

## Future Improvements

Potential areas for further development include:

- Recruitment analytics and reporting.
- Advanced applicant filtering and search.
- Email notifications and automated reminders.
- Improved interview scheduling.
- Resume parsing and AI-assisted recruitment.
- Enhanced dashboard reporting.
- Automated testing and CI/CD improvements.

## Author

**Ayush Sharma**

GitHub: [AyushSharma51](https://github.com/AyushSharma51)

---

*TalentDesk – Simplifying recruitment and HR management.*
