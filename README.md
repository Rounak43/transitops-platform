# TransitOps 🚌

> **Transport Operations Management System** — a full-stack web application built with React, Express, and SQLite.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18 (Vite), React Router v6, Axios |
| Backend    | Node.js, Express.js                     |
| Database   | SQLite (via `better-sqlite3`)           |
| Styling    | Plain CSS / CSS Modules                 |
| Config     | dotenv, CORS                            |

---

## Project Structure

```
TransitOps/
├── client/          # React frontend (Vite)
├── server/          # Express backend
├── .gitignore
├── package.json     # Root scripts (runs both client & server)
└── README.md
```

---

## Getting Started

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Configure environment
```bash
cp server/.env.example server/.env
# Edit server/.env with your settings
```

### 3. Run in development mode
```bash
# Both client + server
npm run dev

# Server only
npm run dev:server

# Client only
npm run dev:client
```

---

## Ports

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:5173       |
| Backend  | http://localhost:5000       |
| Health   | http://localhost:5000/api/health |

---



## Module Overview

| Module        | Description                        |
|---------------|------------------------------------|
| Vehicles      | Fleet registration and tracking    |
| Drivers       | Driver profiles and assignments    |
| Trips         | Route and trip scheduling          |
| Maintenance   | Vehicle service logs               |
| Fuel Expenses | Fuel consumption tracking          |
| Analytics     | Reports and KPI dashboards         |
| Settings      | System configuration               |
