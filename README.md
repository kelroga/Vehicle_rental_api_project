# Vehicle Rental System — Backend API

**ITEC 116 Final Project: Systems Integration Backend Prototype**

A working REST backend for the Vehicle Rental System designed in Laboratory Activities 04–06. Customers register, log in, browse vehicles and submit rental requests; administrators manage the vehicle fleet and approve, reject or complete requests.

| Component | Technology |
|---|---|
| Backend framework | NestJS 10 (TypeScript) |
| ORM | TypeORM 0.3 |
| Database | MySQL 8 (also tested on MariaDB 10) |
| Authentication | JWT (`@nestjs/jwt` + Passport), bcrypt password hashing |
| API testing | Postman (collection included: 64 requests, 124 assertions) |
| Version control | Git & GitHub |

---

## 1. How the project meets the requirements

| Requirement (Final Project §3) | Where it is implemented |
|---|---|
| **3.1 User login** | `POST /api/v1/auth/login` → `src/auth/` |
| **3.1 JWT authentication** | Login returns `accessToken`; verified by `src/auth/jwt.strategy.ts` |
| **3.1 Protected routes** | Global `JwtAuthGuard`: **every** route needs a valid token unless marked `@Public()` |
| **3.1 Password hashing** | bcrypt (10 salt rounds) in `users.service.ts`; hash is never returned (`@Exclude`, `select: false`) |
| **3.1 Input validation** | `class-validator` DTOs + global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`) |
| **3.2 At least two CRUD modules** | **Vehicles** (full CRUD) and **Rental Requests** (create/read/update/delete), plus **Users** |
| **3.3 At least 20 endpoints** | **22 endpoints** (table below) |
| **3.3 GET, POST, PUT/PATCH, DELETE** | All five methods are used: GET, POST, PUT, PATCH, DELETE |
| **3.4 MySQL database** | `vehicle_rental_db` with tables `users`, `vehicles`, `rental_requests`; schema in `database/schema.sql` |
| **3.4 TypeORM entities for every table** | `user.entity.ts`, `vehicle.entity.ts`, `rental-request.entity.ts` |
| **3.4 Entity relationships** | `User 1—M RentalRequest`, `Vehicle 1—M RentalRequest` (`@OneToMany` / `@ManyToOne`) |
| **3.4 PKs, FKs, normalization** | Auto-increment PKs, named FKs, UNIQUE and CHECK constraints from the Lab 04 data dictionary |

### Traceability to the labs

- **Lab 04 (Database Design):** column names match the data dictionary exactly (`UserID`, `DailyRate`, `RequestStatus`…). Table names are lowercase (`users`, `vehicles`, `rental_requests`) because MySQL on Windows stores table names in lowercase; mixed-case names cause a "table already exists" error there. The tables keep the data dictionary's sizes, ENUMs, UNIQUE (`Email`, `PlateNumber`) and CHECK (`DailyRate > 0`, `TotalCost >= 0`) constraints. One extra CHECK (`EndDate > StartDate`) and an index on `(VehicleID, StartDate, EndDate)` were added for the overlap rule.
- **Lab 05 (REST API Design):** all 16 endpoints from the Part C summary table are implemented with the same URIs, methods, success codes, access levels and the standard error format. 6 more endpoints were added to reach 22.
- **Lab 06 (Authentication & Security):** the login flow, the 401/403 rules and all six security measures are implemented (see §5).

---

## 2. Setup

### Prerequisites
- Node.js 18 or newer
- MySQL 8.0.16+ (XAMPP's MariaDB 10.2+ also works)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create the database (in MySQL Workbench, phpMyAdmin or the mysql CLI)
#    CREATE DATABASE vehicle_rental_db CHARACTER SET utf8mb4;

# 3. Create your .env file and set your MySQL username/password and a JWT secret
cp .env.example .env        # Windows: copy .env.example .env

# 4. Create the tables and the sample data (admin account, sample customer, 6 vehicles)
npm run seed

# 5. Start the server
npm run start:dev           # development (auto-restart)
# or: npm run build && npm run start:prod
```

The API runs at **http://localhost:3000/api/v1**.

With `DB_SYNC=true` TypeORM creates the tables from the entities automatically. If you prefer to create them by hand, run `database/schema.sql` first.

### Seeded accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@rental.com` | `Admin@12345` (change via `.env`) |
| Customer | `juan@example.com` | `Customer123` |

Admins can only be created by the seed script or promoted by another admin (`PATCH /users/{id}` with `"role": "Admin"`); public registration always creates a Customer.

---

## 3. Endpoints (22)

Base path: `/api/v1`. Protected routes need the header `Authorization: Bearer <accessToken>`.

| # | Method | Endpoint | Description | Access | Success | Errors |
|---|---|---|---|---|---|---|
| 1 | POST | `/auth/login` | Log in, receive a JWT | Public | 200 | 400, 401, 429 |
| 2 | GET | `/auth/me` | View the logged-in user's profile | Authenticated | 200 | 401 |
| 3 | POST | `/users` | Register a customer account | Public | 201 | 400, 409, 429 |
| 4 | GET | `/users` | View all user accounts | Admin | 200 | 401, 403 |
| 5 | GET | `/users/{id}` | View a user account | Own / Admin | 200 | 401, 403, 404 |
| 6 | PATCH | `/users/{id}` | Update name/email (role: Admin only) | Own / Admin | 200 | 400, 401, 403, 404, 409 |
| 7 | PATCH | `/users/{id}/password` | Change own password | Own | 200 | 400, 401, 403 |
| 8 | DELETE | `/users/{id}` | Delete a user account | Admin | 204 | 400, 401, 403, 404, 409 |
| 9 | GET | `/users/{id}/rental-requests` | View a user's rental requests | Own / Admin | 200 | 401, 403, 404 |
| 10 | GET | `/vehicles` | View and filter vehicles (paginated) | Public | 200 | 400 |
| 11 | GET | `/vehicles/{id}` | View one vehicle | Public | 200 | 404 |
| 12 | POST | `/vehicles` | Add a vehicle | Admin | 201 | 400, 401, 403, 409 |
| 13 | PUT | `/vehicles/{id}` | Replace all editable vehicle details | Admin | 200 | 400, 401, 403, 404, 409 |
| 14 | PATCH | `/vehicles/{id}` | Update selected vehicle details | Admin | 200 | 400, 401, 403, 404, 409 |
| 15 | DELETE | `/vehicles/{id}` | Remove a vehicle listing | Admin | 204 | 401, 403, 404, 409 |
| 16 | GET | `/vehicles/{id}/availability` | Check availability and price for dates | Public | 200 | 400, 404 |
| 17 | GET | `/vehicles/{id}/rental-requests` | View requests for a vehicle | Admin | 200 | 401, 403, 404 |
| 18 | POST | `/rental-requests` | Submit a rental request | Authenticated | 201 | 400, 401, 404, 409 |
| 19 | GET | `/rental-requests` | View requests (Admin: all, Customer: own) | Authenticated | 200 | 400, 401, 403 |
| 20 | GET | `/rental-requests/{id}` | View one rental request | Own / Admin | 200 | 401, 403, 404 |
| 21 | PATCH | `/rental-requests/{id}` | Approve, reject or complete a request | Admin | 200 | 400, 401, 403, 404, 409 |
| 22 | DELETE | `/rental-requests/{id}` | Withdraw a Pending/Rejected request | Own / Admin | 204 | 401, 403, 404, 409 |

Endpoints 1, 2, 7, 8, 16 and 22 are new compared with Lab 05; the other 16 are the Lab 05 endpoints.

### Query parameters
- `GET /vehicles?vehicleType=SUV&brand=Toyota&availabilityStatus=Available&minRate=1000&maxRate=3000&page=1&limit=10`
- `GET /vehicles/2/availability?startDate=2026-12-01&endDate=2026-12-03`
- `GET /rental-requests?requestStatus=Pending&vehicleId=2&userId=1` (`userId` filter is for admins)

### Example: login → submit a request

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "juan@example.com", "password": "Customer123" }
```
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": { "userId": 2, "fullName": "Juan Dela Cruz", "email": "juan@example.com", "role": "Customer" }
}
```
```http
POST /api/v1/rental-requests
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{ "vehicleId": 2, "startDate": "2026-12-01", "endDate": "2026-12-03" }
```
```json
{
  "rentalId": 1, "userId": 2, "vehicleId": 2,
  "startDate": "2026-12-01", "endDate": "2026-12-03",
  "totalCost": 5000, "requestStatus": "Pending"
}
```

### Standard error format (from Lab 05)

```json
{
  "success": false,
  "statusCode": 404,
  "message": "No vehicle exists with ID 99.",
  "errors": ["No vehicle exists with ID 99."],
  "timestamp": "2026-11-17T08:00:00.000Z"
}
```
Validation errors use `"message": "Validation failed."` and list every problem in `errors`. Unexpected server errors return 500 without exposing SQL or stack traces.

---

## 4. Business rules

| Rule | How it is enforced |
|---|---|
| Customers only see and change their own data | Ownership check in the services (`assertSelfOrAdmin`) → 403 |
| The server sets `userId` and `totalCost` | `userId` comes from the JWT; `totalCost = dailyRate × days`. Sending either field returns 400 |
| Rental days | `endDate` is the return date: 2026-12-01 → 2026-12-03 = 2 days. Max 30 days; `startDate` cannot be in the past |
| **No overlapping approved rentals** (Lab 04) | Checked on submit and again on approve (409). The vehicle row is locked (`SELECT … FOR UPDATE`) inside a transaction so two simultaneous requests cannot both pass the check |
| Back-to-back bookings allowed | A booking may start on the day the previous one is returned |
| Status workflow | `Pending → Approved / Rejected`, `Approved → Completed`. Anything else → 400 |
| Unavailable vehicles | Cannot be requested or approved (409) |
| Keep rental history | Vehicles/users with rental requests cannot be deleted (409, FK `ON DELETE RESTRICT`); approved/completed requests cannot be deleted. Set a vehicle to `Unavailable` instead |
| Unique email / plate number | Checked in the service (409) and by UNIQUE constraints in MySQL |

---

## 5. Security (Lab 06)

| Security measure | Implementation |
|---|---|
| **Password hashing** | bcrypt, 10 salt rounds. The hash column is `select: false` and `@Exclude()`d, so it never appears in a response |
| **JWT authentication** | HS256 token with `sub`, `email`, `role`; expires after `JWT_EXPIRES_IN` (default 1h). On every request the user is reloaded from the database, so a deleted user's token stops working and role changes apply immediately |
| **HTTPS** | Set `SSL_KEY_PATH` and `SSL_CERT_PATH` to serve HTTPS directly, or deploy behind an HTTPS reverse proxy/host. `helmet` adds secure HTTP headers (HSTS, no-sniff, etc.) |
| **Input validation** | DTOs validate types, lengths, formats, ENUMs and dates; unknown fields are rejected. TypeORM uses parameterized queries, which prevents SQL injection |
| **Role-based access control** | `@Roles(Role.Admin)` + global `RolesGuard` (403), plus ownership checks for customer data |
| **Rate limiting** | `@nestjs/throttler`: 100 requests/min per IP overall, **5 login attempts/min**, 10 registrations/min → 429 |

### Authentication flow (matches the Lab 06 diagram)

```
User ──► POST /auth/login ──► AuthService: find user by email (MySQL)
                                   │ bcrypt.compare(password, hash)
                     wrong ◄───────┤
               401 Unauthorized    │ correct
                                   ▼
                          JWT signed and returned
                                   │
User ──► GET /users (Authorization: Bearer <token>)
              │
     JwtAuthGuard: token missing / invalid / expired ──► 401 Unauthorized
              │ valid
     RolesGuard: Customer on an Admin-only route ──────► 403 Forbidden
              │ allowed
     Controller → Service → MySQL ──► 200 OK + data
```

Login returns the same message for a wrong email and a wrong password, so attackers cannot tell which emails are registered.

---

## 6. Testing with Postman

1. Start the server and run `npm run seed` once.
2. In Postman: **Import** → `postman/Vehicle-Rental-API.postman_collection.json`.
3. Open the collection → **Run** (Collection Runner) → run all requests in order.

The collection logs in as admin, registers a fresh customer, then tests every endpoint, including the error cases (401, 403, 404, 409, 400). Tokens and IDs are saved to collection variables automatically, so no copy-pasting is needed. Expected result: **64 requests, 124 passing assertions**.

From the command line: `npx newman run postman/Vehicle-Rental-API.postman_collection.json`

> Running the whole collection twice within one minute will hit the login rate limit (429). That shows rate limiting is working; wait a minute and run again.

---

## 7. Project structure

```
src/
├── main.ts                       # bootstrap: /api/v1 prefix, helmet, CORS, validation, error filter
├── app.module.ts                 # MySQL connection, rate limiting, global guards
├── auth/                         # login, JWT strategy, /auth/me
├── users/                        # User entity, registration, profile, admin user management
├── vehicles/                     # Vehicle entity, CRUD, filtering, availability
├── rental-requests/              # RentalRequest entity, booking rules, status workflow
├── common/
│   ├── guards/                   # JwtAuthGuard (401), RolesGuard (403)
│   ├── decorators/               # @Public(), @Roles(), @CurrentUser()
│   ├── filters/                  # standard error response format
│   └── dto/, enums.ts, ...
└── database/
    ├── typeorm.config.ts         # connection settings from .env
    ├── check-constraints.ts      # adds the Lab 04 CHECK constraints
    └── seed.ts                   # admin, sample customer, sample vehicles
database/schema.sql               # SQL version of the schema
postman/                          # Postman collection
```

---

## 8. Pushing to GitHub

```bash
git init            
git add .
git commit -m "Vehicle Rental API final project"
git branch -M main
git remote add origin https://github.com/<your-username>/vehicle-rental-api.git
git push -u origin main
```

`.env` is listed in `.gitignore`, so your database password and JWT secret are not uploaded; `.env.example` shows which settings are needed.
