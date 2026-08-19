# 🚀 TaskMaster Cloud - Full-Stack Task Management System

A production-grade, multi-tenant Task Management platform featuring a **NestJS REST API** backend and a modern **Next.js (App Router)** frontend. Designed with private user task isolation, live **OpenWeatherMap** weather forecasting, **Cloudinary / S3** file attachment storage, automated **SendGrid / Resend / Nodemailer** email notifications, and dynamic **Kanban & List views**.

---

## 🏛️ System Architecture

```mermaid
flowchart TB
    subgraph Client ["Frontend (Next.js 14 App Router)"]
        UI["TailwindCSS + Lucide UI"]
        State["React Query + Auth Context"]
        Views["Kanban Board / List View / Analytics View"]
        UI --> State
        State --> Views
    end

    subgraph Backend ["Backend (NestJS API Gateway)"]
        AuthModule["Auth Module (JWT & Bcrypt)"]
        TasksModule["Tasks Module (CRUD, Pagination, Filters)"]
        Guards["JwtAuthGuard & ExceptionFilter"]
        
        AuthModule --> Guards
        TasksModule --> Guards
    end

    subgraph Integrations ["Third-Party Integrations"]
        WeatherService["Weather Service (OpenWeatherMap API + Cache)"]
        StorageService["Storage Service (Cloudinary / S3 / Local Multer)"]
        EmailService["Email Service (Resend / SendGrid / Nodemailer)"]
    end

    subgraph Database ["Database Layer"]
        Prisma["Prisma ORM"]
        DB[("PostgreSQL / SQLite")]
        Prisma --> DB
    end

    Client -->|REST API with Bearer JWT| Backend
    TasksModule --> Prisma
    TasksModule -->|Fetch Live Location Weather| WeatherService
    TasksModule -->|Upload Attachments| StorageService
    TasksModule -->|Send Creation / Completion Notifications| EmailService
```

---

## ✨ Features

### 1. 🔐 Authentication & Security
- Secure registration and login with **JWT** tokens and **bcrypt** password hashing (salt rounds: 10).
- Passport JWT strategy with `JwtAuthGuard` protecting private routes.
- **Strict Data Isolation**: Tasks are strictly scoped to the authenticated user's ID at the database query level.
- Custom parameter decorator `@CurrentUser()` and centralized `AllExceptionsFilter`.
- Input validation & sanitization via `class-validator` and `class-transformer`.

### 2. 📋 Task Management (Full CRUD + Analytics)
- **Fields**: `title`, `description`, `status` (*PENDING, IN_PROGRESS, COMPLETED, CANCELLED*), `priority` (*LOW, MEDIUM, HIGH, URGENT*), `dueDate`, `location` (City/Place), `attachments` (File URL array), `tags` (custom labels), and `userId`.
- **Advanced Filtering & Pagination**: Filter by status, priority, due date range (`startDate`/`endDate`), debounced search across title and description, with customizable sorting (`createdAt`, `dueDate`, `priority`, `title`) and page limit controls.
- **Real-Time Analytics**: Dashboard summary metrics calculating velocity, completion percentage, overdue count, and status/priority distributions.

### 3. 🌐 Third-Party Integrations
- **🌤️ Weather Context (OpenWeatherMap)**: Every task with a location displays live temperature, feels-like temp, weather condition icon, humidity, and wind speed. Includes an in-memory 10-minute cache and fallback geocoding.
- **📎 File Attachments (Cloudinary / AWS S3 / Local Multer)**: Upload screenshots, PDFs, documents up to 10MB with image previews and secure URLs.
- **📧 Automated Notifications (Resend / SendGrid / Nodemailer)**:
  - **Task Created**: Sends an automated confirmation email with task details.
  - **Task Completed**: Sends a congratulatory email when a task is marked complete.

### 4. 🎨 Modern Next.js Frontend
- **Multiple View Modes**:
  - **Kanban Board**: Drag/move workflow columns with status counters.
  - **List View**: Sortable tabular view with priority badges, overdue countdowns, and quick actions.
  - **Analytics Tab**: Visual velocity bars and distribution charts.
- **Instant Weather Preview**: Typing a city inside the Create Task modal instantly previews the live weather before saving!
- **Glassmorphism UI**: Curated color palette, dark mode, smooth transitions, and celebratory confetti animations upon task completion.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | NestJS, TypeScript, Prisma ORM, Passport.js, JWT, Bcrypt, Multer, Swagger/OpenAPI, Jest |
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS, TanStack React Query, Lucide Icons, Canvas Confetti |
| **Database** | SQLite (zero-config local) / PostgreSQL (production) via Prisma |
| **Third-Party APIs** | OpenWeatherMap API, Resend / SendGrid / Nodemailer, Cloudinary / S3 |

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js v18+ or v20+
- npm or yarn

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Initialize database schema and generate Prisma client
npx prisma generate
npx prisma db push

# Start the NestJS development server
npm run start:dev
```

Backend will be running at: **`http://localhost:5000/api`**  
Interactive Swagger API documentation: **`http://localhost:5000/api/docs`**

### 2. Frontend Setup

```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Start Next.js development server
npm run dev
```

Frontend will be running at: **`http://localhost:3000`**

---

## ⚙️ Environment Variables Reference

### Backend (`backend/.env`)

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database
# Local SQLite default: "file:./dev.db"
# PostgreSQL: "postgresql://user:password@localhost:5432/taskmaster_db?schema=public"
DATABASE_URL="file:./dev.db"

# JWT Authentication
JWT_SECRET=super-secret-jwt-key-change-this-in-production-123456
JWT_EXPIRES_IN=7d

# Email Service (Options: "resend", "sendgrid", "smtp", "console")
EMAIL_PROVIDER=console
EMAIL_FROM="TaskMaster <notifications@taskmaster.app>"
RESEND_API_KEY=re_your_resend_key_here
SENDGRID_API_KEY=SG.your_sendgrid_key_here
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# File Storage (Options: "cloudinary", "s3", "local")
STORAGE_PROVIDER=local
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# OpenWeatherMap API
OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🧪 Testing

Run backend unit and integration test suites:

```bash
cd backend
npm test
```

---

## 🚢 Deployment Guide

### Deploying Frontend to Vercel
1. Push this repository to GitHub.
2. Import the project into **[Vercel](https://vercel.com)**.
3. Set **Root Directory** to `frontend`.
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL`: URL of your deployed backend (e.g., `https://your-backend.onrender.com/api`).
5. Click **Deploy**.

### Deploying Backend to Render / Railway / Fly.io
1. Create a new **Web Service** pointing to the GitHub repo.
2. Set **Root Directory** to `backend`.
3. Set Build Command: `npm install && npx prisma generate && npm run build`
4. Set Start Command: `npx prisma db push && npm run start:prod`
5. Create a managed **PostgreSQL Database** on Render or Railway, and set `DATABASE_URL` to its connection string.
6. Configure `JWT_SECRET`, `EMAIL_PROVIDER`, `STORAGE_PROVIDER`, and third-party API keys in the dashboard environment variables.

---

## ⚖️ Engineering Trade-Offs & Future Improvements

### Trade-Offs Made:
1. **Prisma with SQLite / PostgreSQL Dual Support**:
   - *Choice*: Used SQLite as the default local driver for immediate zero-config developer startup, while maintaining a pure Prisma schema that transitions seamlessly to PostgreSQL in production.
   - *Trade-off*: SQLite does not support native enums in the DB level (stored as strings with DTO validation), but enables zero-friction onboarding.
2. **Provider-Agnostic Third-Party Services**:
   - *Choice*: Abstracted email, file storage, and weather behind modular NestJS providers with automatic fallback mechanisms.
   - *Trade-off*: Standardized metadata across storage engines without taking deep dependencies on vendor-specific proprietary features.
3. **Optimistic Updates vs Absolute Consistency**:
   - *Choice*: React Query handles cache invalidation after mutations to ensure fresh server state while maintaining smooth client-side transitions.

### Future Enhancements with More Time:
- **WebSocket / Server-Sent Events (SSE)**: Live real-time collaboration where multiple users can share a project workspace with live status changes.
- **Recurring Tasks & Cron Reminders**: BullMQ Redis background job queue for automated daily email digests and upcoming deadline reminders.
- **Subtasks & Checklist Progress**: Nested subtasks with percentage-based progress indicators on the card.
- **Activity Audit Trail**: Historical change log tracking who modified status, due dates, or comments.
