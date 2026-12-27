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
1. Set environment variables from `backend/.env.production.example` (`NODE_ENV=production`, `FRONTEND_URL`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, R2 credentials — ensure `R2_ACCOUNT_ID` is the 32-char hex ID only).
   - Optional auth/email vars: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_AUTH_MAX_AGE_SECONDS`, `GOOGLE_CLIENT_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`.
2. Build / release command:
   ```bash
   npm install && npx prisma generate && npx prisma db push
   ```
   **Windows PowerShell 5.1 (run inside `backend/`):**
   ```powershell
   cd backend
   npm install; npx prisma generate; npx prisma db push
   ```
   - If `backend/.env` already points to your **production** Supabase `DATABASE_URL` and `DIRECT_URL`, run the PowerShell command above from `backend/` (or `npm run prisma:deploy` to apply committed migrations instead of `prisma db push`). Do **not** run `npm run prisma:migrate` (`migrate dev`) against production.
   - If the production DB is empty and needs initial seed data, run `npm run prisma:seed`.
3. Start command:
   ```bash
   npm start
   ```

### Sync Local Templates to Production (Safe Upsert)
Copies only `template_categories`, `event_types`, `templates` (colors, KM/EN text, `musicUrl`, `coverImageUrl`, `mapQrImageUrl`, `defaultConfigJson`), `template_images`, and event category links — without touching production users, events, guests, or payments.

> Only use this script when `backend/.env` points to a **separate local DB**. It will exit if `DATABASE_URL === PROD_DATABASE_URL`.

1. Ensure production schema is synced (`npx prisma db push`).
2. Run from `backend/` in PowerShell (use the **Session pooler** URI on port `5432` with `?sslmode=require` if port `6543` is unreachable):
   ```powershell
   cd backend
   $env:PROD_DATABASE_URL="YOUR_PRODUCTION_DATABASE_URL"
   node scripts/sync-templates-to-prod.js
   ```

### Frontend (Vercel)
1. Set Root Directory to `frontend`.
2. Set `VITE_API_URL` to your deployed backend API URL (e.g. `https://api.evorainvite.com/api`).
   - Optional auth vars: `VITE_TELEGRAM_BOT_USERNAME`, `VITE_GOOGLE_CLIENT_ID`.
   - For Telegram Login, bind your production domain with `/setdomain` in [@BotFather](https://t.me/BotFather).
3. `frontend/vercel.json` handles SPA route rewrites (`/login`, `/dashboard`, `/i/:slug`, etc.).

# for testing
Admin: admin@evorainvite.com / Admin@123456
Customer: sokha@evorainvite.com / Customer@123456

cd backend
npx prisma migrate deploy