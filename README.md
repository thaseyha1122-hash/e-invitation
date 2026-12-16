# EVORA INVITE

Digital Invitations & Event Management Platform by **DigitX Technology**.

- **Frontend:** React 19 + Vite + Tailwind CSS v4 (deployed on **Vercel**)
- **Backend:** Node.js + Express.js + Prisma ORM (deployed on Node.js-compatible hosting)
- **Database Hosting:** **Supabase PostgreSQL** (via Prisma `DATABASE_URL` pooler + `DIRECT_URL` for migrations)
- **File Storage:** Cloudflare R2

> All business logic, JWT authentication, authorization, and database operations run inside the Node.js/Express backend. Supabase is used strictly as hosted PostgreSQL.

---

## Project Structure

```text
evora-invite/
├── frontend/
│   ├── src/
│   ├── .env.example
│   ├── .env.production.example
│   └── vercel.json
└── backend/
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.js
    ├── src/
    │   ├── config/            # env, prisma (+ connection check), Cloudflare R2 client
    │   ├── controllers/
    │   ├── middleware/
    │   ├── routes/            # 13 REST API modules
    │   ├── utils/
    │   ├── validators/
    │   ├── app.js
    │   └── server.js
    ├── .env.example
    └── .env.production.example
```

---

## 1. Supabase PostgreSQL Setup

1. Create a project in [Supabase](https://supabase.com/).
2. Go to **Project Settings -> Database -> Connection string**.
3. Copy both connection strings into `backend/.env`:
   - **`DATABASE_URL` (Transaction Pooler, port `6543`)**: used at runtime by Express + Prisma. Append `?pgbouncer=true&connection_limit=1&sslmode=require`.
   - **`DIRECT_URL` (Direct / Session connection, port `5432`)**: used by Prisma CLI for migrations (`prisma migrate`). Append `?sslmode=require`.
4. Never place `DATABASE_URL`, `DIRECT_URL`, or `JWT_SECRET` in `frontend/`.

---

## 2. Local Development Setup

```bash
# 1. Install dependencies
npm --prefix backend install
npm --prefix frontend install

# 2. Configure environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit backend/.env with your Supabase DATABASE_URL, DIRECT_URL, JWT_SECRET, and R2 keys

# 3. Generate Prisma client, run migrations, and seed data
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate -- --name init
npm --prefix backend run prisma:seed

# 4. Start backend (http://localhost:5000) and frontend (http://localhost:5173)
npm --prefix backend run dev
npm --prefix frontend run dev
```

Verify API & database connectivity at `GET http://localhost:5000/api/health`.

### Demo Accounts (from `seed.js`)
- **Admin:** `admin@evorainvite.com` / `Admin@123456`
- **Customer:** `sokha@evorainvite.com` / `Customer@123456`
- **Sample Public Invitation:** `/i/sokha-and-dara-2026`

---

## 3. Database Migrations & Backups

- **Development migrations:** `npm --prefix backend run prisma:migrate -- --name <change_name>`
- **Production migrations (CI/CD or release step):** `npm --prefix backend run prisma:deploy`
- **Backups:**
  - Enable **Supabase Daily Backups / Point-in-Time Recovery (PITR)** in Supabase Dashboard -> Database -> Backups.
  - For manual logical backups before major migrations:
    ```bash
    pg_dump "$DIRECT_URL" --format=custom --no-owner --file="evora_backup_$(date +%F).dump"
    ```

---

## 4. Production Deployment

### Backend (Node.js Host: Railway / Render / Fly.io / VPS)
1. Set environment variables from `backend/.env.production.example` (`NODE_ENV=production`, `FRONTEND_URL`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, R2 credentials).
2. Build / release command:
   ```bash
   npm install && npx prisma generate && npx prisma migrate deploy
   ```
3. Start command:
   ```bash
   npm start
   ```

### Frontend (Vercel)
1. Set Root Directory to `frontend`.
2. Set `VITE_API_URL` to your deployed backend API URL (e.g. `https://api.evorainvite.com/api`).
3. `frontend/vercel.json` handles SPA route rewrites (`/login`, `/dashboard`, `/i/:slug`, etc.).

# for testing
Admin: admin@evorainvite.com / Admin@123456
Customer: sokha@evorainvite.com / Customer@123456