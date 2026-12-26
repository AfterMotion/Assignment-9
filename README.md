# Backtrack: Community Lost & Found Registry

Backtrack is a full-stack Lost & Found web application built for Assignment 9 (SET-1, Student ID `L2B2-0721`). It provides a structured platform for reporting misplaced items, logging found property, verifying ownership through evidence-based claim requests, managing user reports, and monitoring site activity from an administrator dashboard.

## Project Structure

- `backend/` Express, TypeScript, Prisma ORM (SQLite by default, PostgreSQL compatible), bcryptjs, JWT, and Zod validation.
- `frontend/` Next.js 15 App Router, TypeScript, Tailwind CSS, Lucide icons, and local `@fontsource` typography (`Bricolage Grotesque` and `Public Sans`).

## Key Features

### Public & Discovery
- **Landing Page**: Hero section with quick search and direct actions ("Report a Lost Item" and "Report a Found Item"), active found intake board, five most recent lost item reports, About Us mission overview, reunion stories, and practical reporting tips.
- **View Recent Posts (`/posts`)**: Browse all lost and found reports with tabs, category filters, location filters, and keyword search across descriptions and titles.
- **Full Item Details (`/lost-items/[id]`, `/found-items/[id]`)**: View detailed descriptions, dates, locations, optional contact details, potential category matches, and shareable links.

### Reporting & Ownership Verification
- **Report a Lost Item (`/report-lost`)**: Submit item category, title, detailed description (brand, color, distinguishing marks), optional date and location, optional contact phone/email, and optional image upload (ImgBB with local fallback). Owners can mark items as Found or reopen them.
- **Report a Found Item (`/report-found`)**: Submit found item details, date and location found, optional contact details, and image upload.
- **Ownership Claim Flow**: Users can claim found items by providing distinguishing marks, a detailed loss account, proof of purchase, proof photos, matching accessories, security features, and third-party confirmation. Finders can review, approve, or reject claims and update whether the actual owner was found.

### Account & Administration
- **Authentication (`/login`, `/register`, `/change-password`)**: Login via username or email, registration with password confirmation, bcrypt password hashing, JWT session tokens, and password updates.
- **My Profile (`/profile`)**: Edit username, email, phone, and bio; inspect **My Claim Requests** (with finder contact details and review status), **My Lost Items** (mark found, edit, delete), and **My Found Items** (edit, delete, update owner verification status, and approve/reject incoming claims).
- **Admin Dashboard (`/admin`)**: Monitor total reported items, successful reunions, claim breakdowns, category statistics, and manage user accounts (activate or deactivate accounts, search, filter).

## Demo Credentials

After running the backend seed script, the following accounts are available:

| Role | Username | Email | Password |
| --- | --- | --- | --- |
| User | `alex_rivera` | `alex@backtrack.local` | `Password123!` |
| User | `maya_chen` | `maya@backtrack.local` | `Password123!` |
| Admin | `admin_sara` | `admin@backtrack.local` | `Admin123!` |

## Local Setup

### 1. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

The backend API runs at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend client runs at `http://localhost:3000`.

## Environment Variables

### Backend (`backend/.env`)
- `DATABASE_URL`: Database connection string (defaults to `file:./dev.db` for local SQLite).
- `PORT`: API server port (default `5000`).
- `JWT_SECRET`: Secret key used to sign JWT tokens.
- `JWT_EXPIRES_IN`: Token lifetime (default `7d`).
- `CLIENT_URL`: Allowed frontend origin for CORS (default `http://localhost:3000`).
- `IMGBB_API_KEY`: Optional ImgBB API key for external image hosting. When omitted, image uploads fall back safely to embedded data URLs.

### Frontend (`frontend/.env`)
- `NEXT_PUBLIC_API_URL`: Backend API base URL (default `http://localhost:5000/api`).
- `NEXT_PUBLIC_IMGBB_API_KEY`: Optional client-side ImgBB key.

## Verification & Testing

- Run backend integration tests:
  ```bash
  cd backend
  npm run test:api
  ```
- Build backend TypeScript:
  ```bash
  cd backend
  npm run build
  ```
- Build frontend production bundle:
  ```bash
  cd frontend
  npm run build
  ```
