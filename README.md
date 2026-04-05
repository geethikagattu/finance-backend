# Finance Data Processing and Access Control Backend

A RESTful backend API for a finance dashboard system with role-based access control, financial record management, and analytics summaries.

---

## Tech Stack

| Layer        | Choice              |
|--------------|---------------------|
| Runtime      | Node.js             |
| Framework    | Express.js          |
| Auth         | JWT (jsonwebtoken)  |
| Validation   | Zod                 |
| Storage      | In-memory store     |
| Password     | bcryptjs            |

> **Note on Storage:** This project uses an in-memory store (a plain JavaScript object) that simulates a relational database. This was chosen for simplicity and zero-setup. The architecture is designed so that swapping it for a real database (e.g., SQLite via Prisma) requires only changing the `src/db/store.js` layer — all controllers, routes, and middleware stay identical.

---

## Project Structure

```
finance-backend/
├── src/
│   ├── app.js                     # Entry point, Express setup
│   ├── db/
│   │   └── store.js               # In-memory store (simulates DB tables)
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── users.routes.js
│   │   ├── records.routes.js
│   │   └── dashboard.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js     # JWT verification
│   │   ├── role.middleware.js     # RBAC enforcement
│   │   └── validate.middleware.js # Zod input validation
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── users.controller.js
│   │   ├── records.controller.js
│   │   └── dashboard.controller.js
│   └── validators/
│       └── schemas.js             # All Zod schemas
├── prisma/
│   └── schema.prisma              # DB schema (for future SQLite migration)
├── .env
└── package.json
```

---

## Setup & Running

### 1. Clone and install

```bash
git clone <your-repo-url>
cd finance-backend
npm install
```

### 2. Configure environment

Create a `.env` file in the root:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="finance_dashboard_super_secret_key_2024"
JWT_EXPIRES_IN="7d"
PORT=3000
```

### 3. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:3000`

---

## Default Admin Account

A seeded admin account is available immediately on startup:

| Field    | Value                |
|----------|----------------------|
| Email    | admin@finance.com    |
| Password | admin123             |
| Role     | ADMIN                |

---

## Role System

| Role    | Permissions |
|---------|-------------|
| VIEWER  | View records, view summary/recent dashboard |
| ANALYST | Everything VIEWER can do + create records + access category & trend analytics |
| ADMIN   | Full access: manage users, create/update/delete records, all dashboard data |

Role enforcement is implemented via two middleware functions:
- `authorize(...roles)` — hierarchical check (ADMIN ≥ ANALYST ≥ VIEWER)
- `authorizeExact(...roles)` — exact role match (used for ADMIN-only actions)

---

## API Reference

All protected routes require:
```
Authorization: Bearer <token>
```

---

### Auth

#### `POST /auth/register`
Register a new user. Default role: `VIEWER`.

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": { "id": 2, "name": "Jane Doe", "email": "jane@example.com", "role": "VIEWER", "status": "ACTIVE" }
}
```

---

#### `POST /auth/register/admin` 🔒 `ADMIN`
Create a user with a specific role (VIEWER, ANALYST, or ADMIN).

**Body:**
```json
{
  "name": "John Analyst",
  "email": "john@example.com",
  "password": "secret123",
  "role": "ANALYST"
}
```

---

#### `POST /auth/login`
Authenticate and receive a JWT token.

**Body:**
```json
{
  "email": "admin@finance.com",
  "password": "admin123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "name": "Super Admin", "role": "ADMIN" }
  }
}
```

---

#### `GET /auth/me` 🔒
Returns the logged-in user's profile.

---

### Users 🔒 `ADMIN only`

| Method | Endpoint     | Description          |
|--------|--------------|----------------------|
| GET    | /users       | List all users       |
| GET    | /users/:id   | Get user by ID       |
| PATCH  | /users/:id   | Update role/status/name |
| DELETE | /users/:id   | Delete a user        |

**PATCH /users/:id body (all fields optional):**
```json
{
  "role": "ANALYST",
  "status": "INACTIVE",
  "name": "Updated Name"
}
```

---

### Financial Records 🔒

| Method | Endpoint      | Access            | Description             |
|--------|---------------|-------------------|-------------------------|
| GET    | /records      | ALL               | List records (filterable, paginated) |
| GET    | /records/:id  | ALL               | Get single record       |
| POST   | /records      | ANALYST, ADMIN    | Create a record         |
| PUT    | /records/:id  | ADMIN             | Update a record         |
| DELETE | /records/:id  | ADMIN             | Soft delete a record    |

#### `GET /records` — Query Parameters

| Param     | Type   | Description                    | Example          |
|-----------|--------|--------------------------------|------------------|
| type      | string | INCOME or EXPENSE              | ?type=INCOME     |
| category  | string | Filter by category (partial)   | ?category=food   |
| startDate | string | ISO date string                | ?startDate=2024-01-01 |
| endDate   | string | ISO date string                | ?endDate=2024-12-31 |
| page      | number | Page number (default: 1)       | ?page=2          |
| limit     | number | Items per page (default: 10)   | ?limit=20        |

#### `POST /records` body:
```json
{
  "amount": 1500.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2024-03-15",
  "description": "Monthly salary"
}
```

---

### Dashboard 🔒

| Method | Endpoint              | Access            | Description                    |
|--------|-----------------------|-------------------|--------------------------------|
| GET    | /dashboard/summary    | ALL               | Total income, expenses, balance |
| GET    | /dashboard/recent     | ALL               | Recent records (?limit=5)      |
| GET    | /dashboard/categories | ANALYST, ADMIN    | Breakdown by category          |
| GET    | /dashboard/trends     | ANALYST, ADMIN    | Monthly or weekly trends       |

#### `GET /dashboard/summary` response:
```json
{
  "success": true,
  "data": {
    "totalIncome": 5000.00,
    "totalExpenses": 2300.50,
    "netBalance": 2699.50,
    "totalRecords": 12
  }
}
```

#### `GET /dashboard/trends?period=monthly`
`period` can be `monthly` (default) or `weekly`.

```json
{
  "success": true,
  "period": "monthly",
  "data": [
    { "period": "2024-01", "income": 3000, "expense": 1200, "net": 1800 },
    { "period": "2024-02", "income": 2000, "expense": 1100.50, "net": 899.50 }
  ]
}
```

---

## Error Handling

All errors return a consistent shape:

```json
{
  "success": false,
  "message": "Descriptive error message.",
  "errors": [ { "field": "email", "message": "Invalid email address" } ]
}
```

| Status | Meaning                              |
|--------|--------------------------------------|
| 400    | Bad request / validation failed      |
| 401    | Not authenticated / invalid token    |
| 403    | Authenticated but not authorized     |
| 404    | Resource not found                   |
| 409    | Conflict (e.g., duplicate email)     |
| 500    | Internal server error                |

---

## Assumptions & Design Decisions

1. **In-memory store** — Chosen for zero-setup simplicity. All data resets on server restart. The `prisma/schema.prisma` file documents the intended production schema for SQLite/PostgreSQL migration.

2. **Soft delete** — Records are never physically removed. `isDeleted: true` hides them from all queries. This preserves financial audit history.

3. **Role hierarchy** — `ADMIN ≥ ANALYST ≥ VIEWER`. `authorize("ANALYST")` allows both ANALYST and ADMIN through, making access control additive and logical.

4. **Self-protection** — Admins cannot delete or deactivate their own account to prevent accidental lockout.

5. **Public registration** — `POST /auth/register` is public and always creates a VIEWER. To create ANALYST/ADMIN accounts, use `POST /auth/register/admin` with an ADMIN token.

6. **Pagination** — Capped at 100 records per page to prevent abuse.

7. **Dates** — All dates stored as ISO 8601 strings. Client can send any parseable date format.

---

## Testing with Postman / curl

### Step 1: Login as Admin
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.com","password":"admin123"}'
```

Copy the `token` from the response.

### Step 2: Create a record
```bash
curl -X POST http://localhost:3000/records \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount":2500,"type":"INCOME","category":"Salary","date":"2024-03-01"}'
```

### Step 3: View dashboard summary
```bash
curl http://localhost:3000/dashboard/summary \
  -H "Authorization: Bearer <token>"
```
