# Smart Admission Lead Management System (CRM)

## Tech Stack
- **Frontend**: React.js (port 3000)
- **Backend**: Spring Boot Microservices
- **Database**: MySQL
- **Auth**: Spring Security + JWT
- **Storage**: Cloudinary
- **Gateway**: Spring Cloud Gateway (port 8080)

---

## Project Structure

```
Lead Management/
├── backend/
│   ├── api-gateway/        → Port 8080 — routes all requests
│   ├── auth-service/       → Port 8081 — login, register, user management
│   ├── lead-service/       → Port 8082 — leads, follow-ups, dashboard
│   └── document-service/   → Port 8083 — Cloudinary file uploads
└── frontend/               → Port 3000 — React.js UI
```

---

## Prerequisites
- Java 21+ (tested on JDK 27.0.1.1)
- Maven Wrapper (`.\mvnw.cmd` included in each backend service; no global Maven required)
- Node.js 18+
- MySQL 8+

---

## Setup & Run (Windows PowerShell)

### 1. MySQL
Create the databases (auto-created on first run via `createDatabaseIfNotExist=true`):
- `admission_auth_db`
- `admission_lead_db`
- `admission_doc_db`

Update DB credentials (`spring.datasource.username` / `spring.datasource.password`) in each service's `application.properties` if needed (default: `root` / `root`).

### 2. Cloudinary
In `backend/document-service/src/main/resources/application.properties`, replace:
```properties
cloudinary.cloud-name=your_cloud_name
cloudinary.api-key=your_api_key
cloudinary.api-secret=your_api_secret
```
with your actual Cloudinary credentials from https://cloudinary.com/console

### 3. Start Backend Services (in order, using 4 PowerShell terminals)

```powershell
# Terminal 1 - Auth Service (port 8081)
cd backend\auth-service
.\mvnw.cmd spring-boot:run

# Terminal 2 - Lead Service (port 8082)
cd backend\lead-service
.\mvnw.cmd spring-boot:run

# Terminal 3 - Document Service (port 8083)
cd backend\document-service
.\mvnw.cmd spring-boot:run

# Terminal 4 - API Gateway (port 8080)
cd backend\api-gateway
.\mvnw.cmd spring-boot:run
```

### 4. Start Frontend (port 3000)

```powershell
cd frontend
npm install
npm start
```

Open http://localhost:3000 (supports real-time Sign Up and Sign In at `/login`).

---

## First-Time Setup

Register an admin user via Postman or curl:

```bash
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123",
  "fullName": "System Admin",
  "email": "admin@college.edu",
  "role": "ADMIN"
}
```

Then login at http://localhost:3000/login

---

## API Endpoints

### Auth Service (`/api/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/login` | Public | Login, returns JWT |
| POST | `/register` | Public | Register user |
| GET | `/users` | Authenticated | List all users |
| PUT | `/users/{id}/toggle` | Authenticated | Activate/deactivate user |

### Lead Service (`/api/leads`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | All | Get all leads (filter by status/category/assignedTo) |
| POST | `/` | All | Create lead |
| GET | `/{id}` | All | Get lead by ID |
| PUT | `/{id}` | All | Update lead |
| PATCH | `/{id}/status` | All | Update lead status |
| DELETE | `/{id}` | Admin/Manager | Delete lead |
| POST | `/followup` | All | Add follow-up |
| GET | `/{id}/followups` | All | Get follow-up history |
| GET | `/dashboard` | Admin/Manager | Dashboard stats |

### Document Service (`/api/documents`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/upload` | All | Upload file to Cloudinary |
| GET | `/lead/{leadId}` | All | Get documents for a lead |
| DELETE | `/{id}` | All | Delete document |

---

## Roles & Permissions
| Feature | Admin | Manager | Counsellor |
|---------|-------|---------|------------|
| Dashboard & Pipeline | ✅ | ✅ | ❌ |
| View all leads | ✅ | ✅ | Own only |
| Create/Edit leads | ✅ | ✅ | ✅ |
| Delete leads | ✅ | ✅ | ❌ |
| Add follow-ups | ✅ | ✅ | ✅ |
| Upload documents | ✅ | ✅ | ✅ |
| User management | ✅ | ❌ | ❌ |

---

## Lead Statuses
`NEW` → `CONTACTED` → `INTERESTED` → `FOLLOW_UP` → `CONVERTED` / `DROPPED`

## Lead Categories
- **HOT** — High interest, likely to convert
- **WARM** — Moderate interest
- **COLD** — Low engagement

## Lead Sources
`WEBSITE`, `PHONE`, `SOCIAL_MEDIA`, `ADVERTISEMENT`, `REFERRAL`
