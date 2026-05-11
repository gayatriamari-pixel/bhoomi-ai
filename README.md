# BhoomiAI Backend — Complete Setup Guide

---

## What You Get

A real Node.js + SQLite backend with 9 database tables, JWT auth,
full CRUD APIs, Claude AI integration, and a live database viewer.

```
bhoomi-backend/
  server.js            ← start here
  package.json
  .env.example
  db/
    schema.js          ← 9 tables defined here
    seed.js            ← fills DB with real Karnataka data
    reset.js           ← wipe + re-seed
  middleware/
    auth.js            ← JWT verify + role guard + activity logger
  routes/
    auth.js            ← login / logout / me
    properties.js      ← property CRUD + bids + requests
    users.js           ← user management
    admin.js           ← dashboard stats + database viewer
    ai.js              ← Claude fraud/verify/chat/schemes
  uploads/             ← uploaded documents stored here
```

---

## THE 9 DATABASE TABLES

| Table | What it stores |
|---|---|
| `users` | Admin and citizen accounts (bcrypt passwords) |
| `properties` | Every land/building record with GPS coordinates |
| `ownership_history` | Transfer timeline for each property |
| `bids` | Live auction bids per property |
| `purchase_requests` | Direct buy requests |
| `documents` | Uploaded Sale Deeds, RTCs, Aadhaar files |
| `fraud_alerts` | AI-generated fraud flags |
| `activity_log` | Full audit trail of every action |
| `sessions` | Active login sessions |

---

## STEP 1 — Install Node.js

Download Node.js version 20 from: https://nodejs.org

Click the big "LTS" download button. Install it like any normal program.

Check it worked — open Terminal (Mac/Linux) or Command Prompt (Windows):
```
node --version
```
Should show: v20.x.x

---

## STEP 2 — Put the files in a folder

Create a folder called `bhoomi-backend` anywhere on your computer.
Put all the files inside it exactly like this:

```
bhoomi-backend/
  server.js
  package.json
  .env.example
  db/
    schema.js
    seed.js
    reset.js
  middleware/
    auth.js
  routes/
    auth.js
    properties.js
    users.js
    admin.js
    ai.js
```

Create the empty folders `db/`, `middleware/`, `routes/`, `uploads/` if they don't exist.

---

## STEP 3 — Install all packages

Open Terminal or Command Prompt.
Navigate to your bhoomi-backend folder:

```bash
# Mac/Linux:
cd /path/to/bhoomi-backend

# Windows:
cd C:\path\to\bhoomi-backend
```

Then run:
```bash
npm install
```

This downloads Express, SQLite, bcrypt, JWT, and all other packages.
It creates a `node_modules/` folder. Takes 1–2 minutes.

---

## STEP 4 — Create your .env file

Copy the example:
```bash
# Mac/Linux:
cp .env.example .env

# Windows:
copy .env.example .env
```

Open `.env` in any text editor (Notepad, VS Code, etc.)

Fill in these values:

```env
PORT=4000
NODE_ENV=development

# Make up a long random string (at least 32 characters):
JWT_SECRET=myBhoomiAppSecretKey2024RandomString!@#$

# Get from https://console.anthropic.com → API Keys
# If you don't have one yet, leave it — AI uses rule-based fallback
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx

DB_PATH=./bhoomi.sqlite
UPLOADS_DIR=./uploads
FRONTEND_URL=http://localhost:3000
```

Save the file.

---

## STEP 5 — Seed the database with demo data

In your terminal (inside the bhoomi-backend folder):
```bash
node db/seed.js
```

You should see:
```
✅ Schema ready — 9 tables created
👤 Creating users...
   ✓ 9 users
🏡 Creating properties...
   ✓ 8 properties
📜 Creating ownership history...
   ✓ 7 history records
🔨 Creating bids...
   ✓ 11 bids
📥 Creating purchase requests...
   ✓ 2 purchase requests
🚨 Creating fraud alerts...
   ✓ 1 fraud alerts
📋 Creating activity log...
   ✓ 8 activity entries

✅ Database seeded successfully!
```

This creates the file `bhoomi.sqlite` — your entire database in one file.

---

## STEP 6 — Start the server

```bash
node server.js
```

You should see:
```
✅ Schema ready — 9 tables created

🚀  BhoomiAI backend  →  http://localhost:4000
📡  API endpoints    →  http://localhost:4000/api
🏥  Health check     →  http://localhost:4000/api/health
🗄  Database viewer  →  http://localhost:4000/api/admin/database

🔑  Default logins:
    Admin:   admin / admin123
    Citizen: ravi  / ravi123
```

Leave this terminal open. The server runs as long as it's open.

---

## STEP 7 — Verify it's working

Open your browser:

**http://localhost:4000/api/health**

Should show:
```json
{
  "status": "OK",
  "db": { "users": 9, "properties": 8 }
}
```

**http://localhost:4000/api**

Shows all available API endpoints.

---

## HOW TO VIEW THE DATABASE

### Method 1 — Via API (real-time)

First get an admin token:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Copy the `token` from the response. Then:

**See all 9 tables with counts:**
```
GET http://localhost:4000/api/admin/database
Authorization: Bearer YOUR_TOKEN
```

**See records in any specific table:**
```
GET http://localhost:4000/api/admin/database/properties
GET http://localhost:4000/api/admin/database/users
GET http://localhost:4000/api/admin/database/bids
GET http://localhost:4000/api/admin/database/activity_log
GET http://localhost:4000/api/admin/database/ownership_history
```

**Search within a table:**
```
GET http://localhost:4000/api/admin/database/properties?q=Mysuru
GET http://localhost:4000/api/admin/database/users?q=ravi
```

**Paginate large tables:**
```
GET http://localhost:4000/api/admin/database/activity_log?page=2&limit=25
```

### Method 2 — DB Browser for SQLite (visual, free)

1. Download from https://sqlitebrowser.org (free, works on Windows/Mac/Linux)
2. Install and open it
3. Click "Open Database" → select your `bhoomi.sqlite` file
4. Click "Browse Data" tab
5. Choose any table from the dropdown
6. See all records in a spreadsheet view
7. You can edit cells, delete rows, export to CSV/Excel

---

## HOW TO ADD REAL PROPERTY DATA

### Method A — Via the API

Login first to get a token, then:

```bash
curl -X POST http://localhost:4000/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "id": "KA-BLR-2025-010",
    "owner_name": "Srinivasa Rao",
    "phone": "+91 98765 00001",
    "email": "srinivasa@example.com",
    "address": "Survey No. 45, Hosakote Taluk, Bengaluru Rural, Karnataka 562114",
    "area": "4.5 acres",
    "prop_type": "Agricultural Land",
    "latitude": 13.1200,
    "longitude": 77.7900,
    "khata": "KHT-77501",
    "status": "pending",
    "notes": "Rainfed land. Bore well present. Good road access."
  }'
```

**Property types available:**
- Agricultural Land
- Residential Plot
- Residential Apartment
- Independent House
- Commercial Building
- Commercial Plot
- Industrial Land
- Warehouse / Godown
- Farm House
- Mixed Use Building
- Government Land
- Forest / Green Belt

### Method B — Edit seed.js

Open `db/seed.js`, find the `PROPS` array and add your property.
Then run: `node db/reset.js`

⚠️ This deletes all existing data and starts fresh.

### Method C — DB Browser

Open `bhoomi.sqlite` in DB Browser for SQLite.
Go to Browse Data → properties table.
Click the ✚ button to add a new row. Fill in all fields. Click Write Changes.

---

## HOW TO ADD REAL USERS

```bash
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "username": "ramesh_k",
    "password": "secure123",
    "name": "Ramesh Kumar",
    "email": "ramesh@example.com",
    "phone": "+91 98765 11111",
    "role": "citizen",
    "aadhaar": "XXXX-XXXX-5678"
  }'
```

---

## ALL API ENDPOINTS

### Auth
```
POST /api/auth/login       body: {username, password}
GET  /api/auth/me          🔒
POST /api/auth/logout      🔒
```

### Properties
```
GET    /api/properties                  🔒  admin=all, citizen=own only
GET    /api/properties/marketplace      🔒  all for-sale listings
GET    /api/properties/:id              🔒  full detail + bids + history + docs
POST   /api/properties                  🔒 admin  register new
PATCH  /api/properties/:id             🔒 admin  update
DELETE /api/properties/:id             🔒 admin  delete
POST   /api/properties/:id/list        🔒  list for sale  body:{price,description,bids_enabled}
POST   /api/properties/:id/unlist      🔒  remove listing
GET    /api/properties/:id/bids        🔒  all bids
POST   /api/properties/:id/bids        🔒  place bid  body:{amount,bidder_name}
POST   /api/properties/:id/request     🔒  purchase request  body:{buyer_name,phone,message}
```

### Users (admin only)
```
GET    /api/users                       list all
GET    /api/users/:id                   detail
POST   /api/users                       create  body:{username,password,name,email,role}
PATCH  /api/users/:id/status            body:{status: active|deactivated|blocked}
PATCH  /api/users/:id                   update profile
DELETE /api/users/:id                   delete citizen
```

### Admin Dashboard
```
GET   /api/admin/stats                         summary numbers
GET   /api/admin/requests                      purchase requests
PATCH /api/admin/requests/:id                  body:{status,admin_note}
GET   /api/admin/activity?page=1&limit=50      full audit log
GET   /api/admin/fraud-alerts                  all fraud flags
PATCH /api/admin/fraud-alerts/:id/resolve      mark resolved
POST  /api/admin/bids/declare-winner           body:{property_id}
GET   /api/admin/database                      ALL tables + counts
GET   /api/admin/database/:table               table rows  ?page=1&limit=25&q=search
```

### AI Features
```
POST /api/ai/fraud-check      🔒 admin  body:{property_id}
POST /api/ai/verify-document  🔒  multipart: file + doc_type + property_id
POST /api/ai/chat             🔒  body:{messages:[{role:"user",content:"..."}]}
POST /api/ai/schemes          🔒  body:{prop_type,income,property_id}
```

---

## RESET EVERYTHING

To wipe the database and start with fresh demo data:
```bash
node db/reset.js
```

---

## DEVELOPMENT TIP

For auto-restart when you edit files:
```bash
npm run dev
```
(uses nodemon — auto-installed as part of `npm install`)

---

## TROUBLESHOOTING

**"Cannot find module 'better-sqlite3'"**
→ Run `npm install` again

**"Port 4000 already in use"**
→ Change `PORT=4001` in `.env` and restart

**"ANTHROPIC_API_KEY not set"**
→ AI features use rule-based fallback — app still fully works

**SQLite database is locked**
→ Close DB Browser for SQLite if it's open while the server is running

**"UNIQUE constraint failed"**
→ Property ID or username already exists — use a different one

---

## LOGIN CREDENTIALS

| Username | Password | Role |
|---|---|---|
| admin | admin123 | Admin |
| collector | col@2024 | Admin |
| ravi | ravi123 | Citizen |
| meera | meera123 | Citizen |
| suresh | suresh123 | Citizen |
| lakshmi | lakshmi123 | Citizen |
| ganesh | ganesh123 | Citizen |
| priya | priya123 | Citizen |
