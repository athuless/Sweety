# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that helps users record, manage and monitor their blood glucose readings. It provides a daily dashboard, interactive glucose trends, reading history and statistical reports through a responsive user interface.

Built as part of the Kenpath software development assignment.

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Demo Account](#demo-account)
- [API Documentation](#api-documentation)
- [Business Rules and Validation](#business-rules-and-validation)
- [Reports](#reports)
- [Authentication and Security](#authentication-and-security)
- [Testing](#testing)
- [Assumptions and Design Decisions](#assumptions-and-design-decisions)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Features

### Authentication

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- HTTP-only cookie authentication
- Session restoration after browser refresh
- Logout functionality
- Protected API endpoints

### Glucose Management

- Add blood glucose readings
- View previously recorded readings
- Edit existing readings
- Delete readings with confirmation
- Record up to four readings per day
- Prevent duplicate readings for the same time slot
- Automatic dashboard updates after changes

### Dashboard

- Daily glucose statistics
- Highest and lowest glucose readings
- Average glucose level
- Daily reading count
- Interactive month-to-date glucose chart
- Historical date selection
- Empty states for dates without readings

### Reading History

- View previous glucose readings
- Filter by date range
- Filter by time slot
- Pagination with 10 readings per page
- Edit and delete readings directly from the history table

### Reports

- Daily report
- Month-to-date report
- Previous calendar month report
- Highest, lowest and average glucose values
- Total number of readings
- Dynamic reporting periods

### Additional Features

- Responsive user interface
- Interactive charts using Recharts
- Loading and error states
- Reusable React components
- Automated backend tests
- Database seed script

## Screenshots

### Login

![Login](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Add Reading

![Add Reading](screenshots/add-reading.png)

### Reading History

![Reading History](screenshots/readings.png)

### Reports

![Monthly Report](screenshots/monthly-report.png)

### Mobile View

![Mobile Dashboard](screenshots/mobile.png)

<details>
<summary>View additional screenshots</summary>

#### Registration

![Registration](screenshots/register.png)

#### Edit Reading

![Edit Reading](screenshots/edit-reading.png)

#### Delete Confirmation

![Delete Reading](screenshots/delete-reading.png)

#### Daily Report

![Daily Report](screenshots/daily-report.png)

#### Month-to-Date Report

![Month-to-Date Report](screenshots/month-to-date.png)

</details>

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| Vite | Development server and production build |
| JavaScript (ES Modules) | Application logic |
| CSS | Responsive styling |
| Axios | HTTP requests |
| Recharts | Interactive glucose charts |
| Lucide React | User interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| PostgreSQL | Relational database |
| Supabase | Hosted PostgreSQL database |
| node-postgres (pg) | Database connection and queries |
| bcrypt | Password hashing |
| JSON Web Token | Authentication |
| cookie-parser | Cookie handling |
| dotenv | Environment variable management |

### Development and Testing

- Git and GitHub
- Postman
- Node.js built-in test runner
- Oxlint

## Application Architecture

Sweety follows a client-server architecture with a React frontend, an Express REST API and a PostgreSQL database.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Axios HTTP Client]
    C --> D[Express REST API]
    D --> E[Authentication Middleware]
    E --> F[Controllers]
    F --> G[PostgreSQL Database]
    G --> F
    F --> C
    C --> B
```

The frontend communicates with the backend through REST API endpoints. Authentication middleware verifies protected requests before the controllers perform database operations.

The database is accessed through the backend using parameterized SQL queries.

## Project Structure

```text
sweety/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DeleteModal.jsx
│   │   │   ├── GlucoseChart.jsx
│   │   │   ├── ReadingModal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatCard.jsx
│   │   ├── pages/
│   │   │   ├── AuthPages.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Readings.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── dashboard.css
│   │   │   └── sidebar.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── supabase.crt
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── readingController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── readingRoutes.js
│   │   └── reportRoutes.js
│   ├── tests/
│   │   └── reading.test.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── database/
│   └── schema.sql
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Local Docker Compose option

This option uses a separate PostgreSQL 16 volume and the Vite development server. The manual Supabase setup below is independent. Stop local servers on ports 5000 and 5173 first.

1. Install Docker with Compose v2. Copy the root `.env.example` to a new root `.env`. Leave any existing `server/.env` alone.
2. Set distinct `POSTGRES_PASSWORD`, `JWT_SECRET` and `DEMO_PASSWORD` values. Use a random secret and a demo password of 8–72 ASCII characters.
3. From the repository root run these commands, waiting for the API to start before seeding.

```bash
docker compose up --build -d
docker compose exec api npm run seed
```

Visit http://localhost:5173 and sign in as `demo@example.com` with the root demo password. The schema runs on first database initialization. Use `docker compose down` to stop the services while keeping the data. The database is internal to Compose and uses an unencrypted local connection. Use this configuration only for local development.

### Prerequisites

Ensure the following are installed or available:

- Node.js 24 LTS or a compatible newer version
- npm
- Git
- Supabase PostgreSQL database
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/athuless/Sweety.git
cd Sweety
```

### 2. Install backend dependencies

```bash
cd server
npm ci
```

### 3. Install frontend dependencies

```bash
cd ../client
npm ci
```

### 4. Configure environment variables

Navigate to the server directory.

```bash
cd ../server
```

Create a `.env` file using the provided `.env.example`.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**Linux or macOS**

```bash
cp .env.example .env
```

Configure the environment variables.

```env
PORT=5000

PGHOST=your_database_host
PGPORT=5432
PGDATABASE=postgres
PGUSER=your_database_username
PGPASSWORD=your_database_password

JWT_SECRET=your_generated_secret
JWT_EXPIRES_IN=1h

DEMO_PASSWORD=your_demo_password
```

Generate a random JWT secret using Node.js.

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

The demo password must contain at least eight characters and must not exceed 72 UTF-8 bytes.

Do not commit the `.env` file or actual database credentials to GitHub.

## Database Setup

Sweety uses PostgreSQL hosted through Supabase.

### 1. Create a database

1. Create a project at [Supabase](https://supabase.com/).
2. Open the project dashboard.
3. Select **Connect**.
4. Obtain the PostgreSQL connection parameters.
5. Use the Session Pooler connection if connecting through an IPv4 network.
6. Update the database variables in `server/.env`.

### 2. Create the database schema

Open the Supabase SQL Editor and execute the contents of:

[database/schema.sql](database/schema.sql)

This creates the following tables within the `sweety` schema.

| Table | Description |
|---|---|
| `sweety.users` | Stores registered users and password hashes |
| `sweety.glucose_readings` | Stores user-specific glucose readings |

### 3. Configure SSL

The backend uses SSL certificate verification when connecting to PostgreSQL.

The database certificate is located at:

```text
server/config/supabase.crt
```

If your database requires a different certificate, download the appropriate certificate from your Supabase database settings and replace the existing certificate.

The configured database role must have permission to access the `sweety` schema and its tables. Row-level security is enabled by the schema script. Use a suitable trusted backend database role or configure appropriate policies.

### Database schema

```mermaid
erDiagram
    USERS ||--o{ GLUCOSE_READINGS : records

    USERS {
        integer id PK
        text name
        text email UK
        text password_hash
        timestamptz created_at
    }

    GLUCOSE_READINGS {
        integer id PK
        integer user_id FK
        date reading_date
        text time_slot
        integer glucose_mg_dl
        timestamptz created_at
    }
```

A composite unique constraint on `user_id`, `reading_date` and `time_slot` prevents duplicate readings.

## Running the Application

Run the backend and frontend in separate terminals.

### Terminal 1 — Backend

From the project root:

```bash
cd server
npm run dev
```

Alternatively:

```bash
npm start
```

The backend runs at:

[http://localhost:5000](http://localhost:5000)

Verify the health endpoint:

[http://localhost:5000/api/health](http://localhost:5000/api/health)

Expected response:

```json
{
  "status": "ok"
}
```

### Terminal 2 — Frontend

From the project root:

```bash
cd client
npm run dev
```

Open the application at:

[http://localhost:5173](http://localhost:5173)

Vite proxies requests beginning with `/api` to the Express server running on port 5000.

## Demo Account

A database seed script is provided to simplify application evaluation.

The script creates:

- One demo user
- 35 days of sample data
- Four readings per day
- 140 glucose readings in total

### Generate sample data

Ensure `DEMO_PASSWORD` is configured in `server/.env`.

From the project root:

```bash
cd server
npm run seed
```

### Demo login credentials

| Field | Value |
|---|---|
| Email | `demo@example.com` |
| Password | Value configured in `DEMO_PASSWORD` |

The seed script generates sample readings relative to the current date in the Asia/Kolkata time zone.

Running the script again when the demo account already exists will leave the existing user and readings unchanged.

Alternatively, a new account can be created through the registration page.

## API Documentation

### Base URL

```text
http://localhost:5000/api
```

### Authentication endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Authenticate a user | No |
| GET | `/auth/me` | Retrieve current user | Yes |
| POST | `/auth/logout` | Clear authentication cookie | No |

### Glucose reading endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/readings` | Retrieve the user's readings |
| POST | `/readings` | Create a reading |
| PUT | `/readings/:id` | Update a reading |
| DELETE | `/readings/:id` | Delete a reading |

### Report endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/daily?date=YYYY-MM-DD` | Daily statistics |
| GET | `/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date statistics |
| GET | `/reports/monthly?date=YYYY-MM-DD` | Previous calendar month statistics |

All reading and report endpoints require authentication.

### Example — Register a user

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "ExamplePassword123"
}
```

### Example — Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "ExamplePassword123"
}
```

A successful login sets an HTTP-only authentication cookie.

When testing through Postman, retain the login cookie for subsequent authenticated requests.

### Example — Add a glucose reading

```http
POST /api/readings
Content-Type: application/json
```

```json
{
  "readingDate": "2026-12-25",
  "timeSlot": "morning_fasting",
  "glucoseMgDl": 95
}
```

### Example — Update a reading

```http
PUT /api/readings/1
Content-Type: application/json
```

```json
{
  "readingDate": "2026-12-25",
  "timeSlot": "morning_fasting",
  "glucoseMgDl": 105
}
```

### Example — Daily report response

```json
{
  "date": "2026-12-25",
  "count": 4,
  "highest": 160,
  "lowest": 95,
  "average": 133.8,
  "readings": [
    {
      "id": 1,
      "timeSlot": "morning_fasting",
      "glucoseMgDl": 95
    },
    {
      "id": 2,
      "timeSlot": "after_breakfast",
      "glucoseMgDl": 145
    },
    {
      "id": 3,
      "timeSlot": "after_lunch",
      "glucoseMgDl": 160
    },
    {
      "id": 4,
      "timeSlot": "after_dinner",
      "glucoseMgDl": 135
    }
  ]
}
```

## Business Rules and Validation

### Supported time slots

| Time slot | API value |
|---|---|
| Morning (fasting) | `morning_fasting` |
| After breakfast | `after_breakfast` |
| After lunch | `after_lunch` |
| After dinner | `after_dinner` |

### Validation rules

| Rule | Implementation |
|---|---|
| Maximum readings per day | Four per user |
| Minimum glucose value | 40 mg/dL |
| Maximum glucose value | 600 mg/dL |
| Glucose data type | Whole numbers only |
| Duplicate readings | One reading per time slot per date |
| Future dates | Rejected |
| Invalid calendar dates | Rejected |
| Email uniqueness | Case-insensitive |
| Minimum password length | Eight characters |
| Reading ownership | Restricted to the authenticated user |

Validation is implemented in the backend, with additional frontend validation and database constraints where applicable.

### HTTP response codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required or invalid session |
| 404 | Resource not found |
| 409 | Duplicate or conflicting resource |
| 500 | Internal server error |

## Reports

Sweety supports three reporting periods.

### Daily report

Calculates statistics for a selected date.

### Month-to-date report

Calculates statistics from the first day of the selected month through the selected date, inclusive.

### Previous month report

Calculates statistics for the complete calendar month preceding the selected date.

### Example reporting periods

For a selected date of 25 December 2026:

| Report | Start date | End date |
|---|---|---|
| Daily | 25 Dec 2026 | 25 Dec 2026 |
| Month to date | 1 Dec 2026 | 25 Dec 2026 |
| Previous month | 1 Nov 2026 | 30 Nov 2026 |

Each report includes:

- Highest glucose reading
- Lowest glucose reading
- Average glucose reading rounded to one decimal place
- Total number of readings

The average is calculated using all available readings within the reporting period.

When no readings exist, the API returns a count of zero and null statistical values.

## Authentication and Security

The application implements the following measures:

- Password hashing using bcrypt with a cost factor of 12
- JWT-based authentication using HS256
- HTTP-only authentication cookies
- Strict SameSite cookie configuration
- Secure cookie flag when running in production mode
- Environment-based secret management
- Parameterized PostgreSQL queries
- Database SSL certificate verification
- User-specific database queries
- Backend input validation
- Generic invalid-login responses
- JWT expiration verification

The browser restores authenticated sessions through the `/api/auth/me` endpoint.

Logout clears the authentication cookie. The current implementation does not maintain a server-side token revocation list.

## Testing

### Automated backend tests

The backend uses the Node.js built-in test runner.

From the project root:

```bash
cd server
npm test
```

The automated test suite covers:

- Minimum and maximum glucose values
- Missing glucose values
- Fractional glucose values
- Out-of-range glucose values
- Daily average rounding
- Month-to-date reporting periods
- Previous calendar month calculations
- Leap-year handling
- Invalid pagination and filters
- User-scoped query parameters and empty-page totals

### Test results

```text
Tests:     8
Passed:    8
Failed:    0
Skipped:   0
```

The automated tests focus on validation and report calculations using controlled test data.

### Frontend validation

Vitest and React Testing Library run eight reading form cases covering both limits, rejected inputs, editing and duplicate conflicts. The HTTP client is mocked.

From the project root:

```bash
cd client
npm test
npm run lint
npm run build
```

### Manual testing checklist

| Feature | Expected behaviour |
|---|---|
| Registration | Creates a new user |
| Duplicate registration | Returns a conflict response |
| Valid login | Opens the dashboard |
| Invalid login | Displays an authentication error |
| Browser refresh | Restores a valid session |
| Logout | Clears the authentication cookie |
| Add reading | Saves and updates statistics |
| Edit reading | Updates the existing record |
| Delete reading | Requires confirmation |
| Duplicate reading | Prevents duplicate time slots |
| Invalid glucose value | Rejects invalid input |
| Future reading | Rejects future dates |
| Reading history | Displays and filters previous readings |
| Reports | Calculates statistics for the selected period |

## Assumptions and Design Decisions

### PostgreSQL

PostgreSQL was selected to support relational data modelling, database constraints and aggregate queries for glucose reports.

### Four readings per day

Four predefined time slots are supported. A database-level composite unique constraint ensures that each user can record only one reading per slot per day.

### Time zone

The application uses the Asia/Kolkata time zone when determining the current date for reading validation.

### Glucose units

All glucose readings are recorded in mg/dL.

### Reporting periods

The previous-month report uses the complete preceding calendar month rather than a rolling 30-day period.

### Missing readings

Missing readings are excluded from statistical calculations. They are never treated as zero.

### Authentication

Session restoration uses an HTTP-only cookie and a backend identity verification endpoint.

### Reusable components

The frontend reuses components for statistics cards, reading forms, deletion confirmation and navigation.

### Pagination and filtering

PostgreSQL filters the signed-in user's readings before pagination. The history page requests 10 rows per page. The chart fetches only the selected month through the reference date, up to 124 readings.

```http
GET /api/readings?page=1&limit=20&from=2026-12-01&to=2026-12-25&slot=morning_fasting
```

All parameters are optional. Page defaults to 1 and limit defaults to 20 (maximum 124). Dates are inclusive. Results contain `readings`, `page`, `limit`, `total` and `totalPages`. The newest date comes first, with descending IDs breaking ties. Invalid parameters return HTTP 400.

## Future Improvements

- CSV and PDF report exports
- Additional frontend and integration tests
- Password reset and email verification
- API rate limiting
- Server-side session revocation
- Configurable user time zones
- Configurable glucose measurement units
- Reading reminders and notifications
- Production container images and deployment checks
- Continuous integration and automated deployment

## Author

**Athul S**

GitHub: [@athuless](https://github.com/athuless)

Repository: [Sweety](https://github.com/athuless/Sweety)

---

Developed as part of the Kenpath software development assignment.

This application is intended for recording and visualising glucose readings. It does not provide medical diagnoses or treatment recommendations.