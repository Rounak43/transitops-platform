# 🚛 TransitOps

> **Smart Transport Operations Platform**  
> A full-stack Fleet & Transport Management System built with **React, Express.js, and SQLite** for efficient fleet, driver, trip, maintenance, fuel, and expense management.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Express](https://img.shields.io/badge/Express.js-Backend-000000?logo=express)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-orange)

---

## ✨ Features

- 🚚 Vehicle Management
- 👨‍✈️ Driver Management
- 🛣️ Trip Management
- 🔧 Maintenance Management
- ⛽ Fuel Log Management
- 💰 Expense Tracking
- 📊 Dashboard & Analytics
- 🔐 Authentication & Role-Based Access Control (RBAC)
- 👥 Multi-Role User Management
- 📱 Responsive UI

---

# 🛠️ Tech Stack

| Layer | Technology |
|--------|------------|
| **Frontend** | React.js, React Router, CSS, Fetch API |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite |
| **Authentication** | bcrypt, JWT *(or Session based)* |
| **Version Control** | Git, GitHub |

---

# 📂 Project Structure

```text
TransitOps/
│
├── client/                 # React Frontend
│   ├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── assets/
│   └── App.jsx
│
├── server/                 # Express Backend
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── middleware/
│   ├── database/
│   ├── app.js
│   └── server.js
│
├── package.json
└── README.md
```

---

# 🚀 Getting Started

## 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/TransitOps.git

cd TransitOps
```

---

## 2️⃣ Install Dependencies

### Install Root

```bash
npm install
```

### Install Frontend

```bash
cd client
npm install
```

### Install Backend

```bash
cd ../server
npm install
```

---

## 3️⃣ Configure Environment

Create

```text
server/.env
```

Example

```env
PORT=5000
NODE_ENV=development
```

---

## 4️⃣ Start Development Server

### Backend

```bash
cd server
npm run dev
```

### Frontend

```bash
cd client
npm run dev
```

---

# 🌐 Application URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Health Check | http://localhost:5000/api/health |

---

# 📦 Modules

| Module | Description |
|---------|-------------|
| 🚚 Vehicles | Fleet registration, status & tracking |
| 👨‍✈️ Drivers | Driver profiles, licenses & safety |
| 🛣️ Trips | Route planning & trip scheduling |
| 🔧 Maintenance | Vehicle maintenance records |
| ⛽ Fuel | Fuel log management |
| 💰 Expenses | Operational expense tracking |
| 📊 Dashboard | Fleet analytics & KPIs |
| 👥 Users | User management & RBAC |
| ⚙️ Settings | System configuration |

---

# 🔐 User Roles

| Role | Permissions |
|------|-------------|
| 👨‍💼 Fleet Manager | Full system access |
| 🚛 Driver | View assigned trips & profile |
| 🛡️ Safety Officer | Driver safety & compliance |
| 💼 Financial Analyst | Fuel, expenses & reports |

---

# 📡 REST APIs

<details>
<summary><b>🚚 Vehicles</b></summary>

```http
GET    /api/vehicles
POST   /api/vehicles
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id
```

</details>

<details>
<summary><b>👨‍✈️ Drivers</b></summary>

```http
GET    /api/drivers
POST   /api/drivers
PUT    /api/drivers/:id
DELETE /api/drivers/:id
```

</details>

<details>
<summary><b>🛣️ Trips</b></summary>

```http
GET    /api/trips
POST   /api/trips
PUT    /api/trips/:id
DELETE /api/trips/:id
```

</details>

<details>
<summary><b>🔧 Maintenance</b></summary>

```http
GET    /api/maintenance
POST   /api/maintenance
PUT    /api/maintenance/:id
DELETE /api/maintenance/:id
```

</details>

<details>
<summary><b>⛽ Fuel</b></summary>

```http
GET    /api/fuel
POST   /api/fuel
PUT    /api/fuel/:id
DELETE /api/fuel/:id
```

</details>

<details>
<summary><b>💰 Expenses</b></summary>

```http
GET    /api/expenses
POST   /api/expenses
PUT    /api/expenses/:id
DELETE /api/expenses/:id
```

</details>

<details>
<summary><b>📊 Dashboard</b></summary>

```http
GET /api/dashboard
```

</details>

---

# 🗄️ Database Tables

- Roles
- Users
- Vehicles
- Drivers
- Trips
- MaintenanceLogs
- FuelLogs
- Expenses

---

# 📋 Business Rules

- ✅ Only available vehicles can be assigned to trips.
- ✅ Only available drivers can be assigned to trips.
- ✅ Driver license expiry is validated.
- ✅ Cargo weight cannot exceed vehicle capacity.
- ✅ Vehicle status updates automatically during trips.
- ✅ Driver status updates automatically during trips.
- ✅ Maintenance updates vehicle availability.
- ✅ Foreign key constraints ensure database integrity.

---

# 📸 Screenshots

> Add screenshots here before your hackathon submission.

- Login Page
- Dashboard
- Vehicles
- Drivers
- Trips
- Maintenance
- Fuel
- Expenses

---

# 👨‍💻 Team

| Name | Responsibility |
|------|----------------|
| **Rounak Sharma** | Backend Development, Database & API Integration |
| **Pragya** | Frontend Development & UI |
| **Deepak** | Frontend Development & Integration |

---

# 📄 License

This project was developed as part of a Hackathon for educational purposes.
