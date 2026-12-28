# 🩸 Sanjeevani — Blood Bank Management System
**Backend API** | NestJS + PostgreSQL  

---

## Project Structure
```
sanjeevani-backend/
├── src/
│   ├── main.ts                  ← App entry point
│   ├── app.module.ts            ← Root module (DB config)
│   ├── app.controller.ts        ← GET /api/health
│   ├── auth/                    ← JWT login, guards, roles
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   └── roles.decorator.ts
│   ├── users/                   ← User accounts (Admin/Staff/Doctor)
│   ├── donors/                  ← Donor registry CRUD
│   ├── requests/                ← Blood request management
│   ├── inventory/               ← Blood stock per type
│   ├── camps/                   ← Donation camp management
│   └── activity/                ← Activity log feed
├── schema.sql                   ← Reference SQL schema
├── sanjeevani_v3.html           ← Updated frontend (calls real API)
├── .env                         ← Your DB credentials (edit this!)
└── README.md
```

---

## Prerequisites
Install these if you haven't already:

| Tool | Download |
|------|----------|
| **Node.js 18+** | https://nodejs.org |
| **PostgreSQL 14+** | https://www.postgresql.org/download/windows/ |
| Any browser | — |

---

## Setup — Step by Step

### Step 1 — Create the PostgreSQL Database
Open **pgAdmin** (installed with PostgreSQL) or **psql** command prompt:
```sql
CREATE DATABASE sanjeevani;
```
That's it — NestJS will auto-create all tables on first run.

### Step 2 — Configure Database Credentials
Edit the `.env` file in this folder:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=YOUR_POSTGRES_PASSWORD   ← change this
DB_NAME=sanjeevani
JWT_SECRET=any-random-long-string
PORT=3000
```

### Step 3 — Install Dependencies
Open a terminal in this folder and run:
```bash
npm install
```

### Step 4 — Start the Backend Server
```bash
npm run start:dev
```
You should see:
```
🩸  Sanjeevani API running at: http://localhost:3000/api
🔑  Login:  POST /api/auth/login
📊  Health: GET  /api/health
```

### Step 5 — Open the Frontend
Double-click **sanjeevani_v3.html** to open it in your browser.

Login with any demo account:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sanjeevani.in | admin123 |
| Staff | staff@sanjeevani.in | staff123 |
| Doctor | doctor@sanjeevani.in | doctor123 |

---

## API Endpoints Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login → returns JWT token |
| GET  | `/api/auth/me` | Get current user profile |

### Donors
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/donors` | List all donors (optional `?search=`) |
| GET    | `/api/donors/stats` | Count by blood type |
| GET    | `/api/donors/:id` | Get single donor |
| POST   | `/api/donors` | Register new donor |
| PUT    | `/api/donors/:id` | Update donor |
| DELETE | `/api/donors/:id` | Remove donor |

### Blood Requests
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/requests` | All requests (optional `?status=pending`) |
| GET    | `/api/requests/stats` | Count by status |
| POST   | `/api/requests` | Create new request |
| PATCH  | `/api/requests/:id/status` | Update status → also adjusts inventory |
| PUT    | `/api/requests/:id` | Full update |
| DELETE | `/api/requests/:id` | Delete request |

### Inventory
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/inventory` | All blood types + units |
| GET    | `/api/inventory/summary` | With critical flags |
| PUT    | `/api/inventory/:bloodType/units` | Set absolute units |
| POST   | `/api/inventory/:bloodType/add` | Add units (restock) |
| POST   | `/api/inventory/:bloodType/deduct` | Deduct units |

### Camps
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/camps` | All camps (optional `?status=upcoming`) |
| GET    | `/api/camps/stats` | Counts + totals |
| POST   | `/api/camps` | Schedule new camp |
| PUT    | `/api/camps/:id` | Update camp |
| DELETE | `/api/camps/:id` | Delete camp |

### Activity
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/activity` | Recent activity feed (`?limit=20`) |
| POST   | `/api/activity` | Log new activity |

### Health
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/health` | Server status check |

---

## How It All Connects

```
sanjeevani_v3.html  →  fetch()  →  NestJS API (port 3000)
                                         ↓
                                   PostgreSQL DB
                                   (sanjeevani)
```

- JWT token is stored in memory (in `api._token`) after login
- Every request sends `Authorization: Bearer <token>` header
- All mutations (create/update/delete) trigger a full refresh from the server
- Inventory auto-decrements when a blood request is marked "Fulfilled"
- All seed data is auto-inserted on first startup

---

## Roles & Permissions

| Feature | Admin | Staff | Doctor |
|---------|-------|-------|--------|
| View all data | ✅ | ✅ | ✅ |
| Register donors | ✅ | ✅ | ❌ |
| Toggle eligibility | ✅ | ✅ | ❌ |
| Create blood requests | ✅ | ✅ | ✅ |
| Fulfill / cancel requests | ✅ | ✅ | ❌ |
| Update inventory | ✅ | ✅ | ❌ |
| Schedule camps | ✅ | ✅ | ❌ |
| Manage users | ✅ | ❌ | ❌ |

---

## Troubleshooting

**`ECONNREFUSED` in browser console**  
→ Backend isn't running. Run `npm run start:dev` first.

**`password authentication failed for user "postgres"`**  
→ Wrong password in `.env`. Check what you set during PostgreSQL install.

**`database "sanjeevani" does not exist`**  
→ Run `CREATE DATABASE sanjeevani;` in pgAdmin or psql.

**Port 3000 already in use**  
→ Change `PORT=3001` in `.env` and update `API_BASE` in the HTML from `3000` to `3001`.

**CORS error in browser**  
→ Make sure you're opening the HTML file directly (file://), not serving it from a different port.

thanks
