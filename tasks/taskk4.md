Update Evora Invite to use Supabase as the hosted PostgreSQL database.

Technology stack:
- Frontend: React + Vite.
- Backend: Node.js + Express.js.
- Database hosting: Supabase PostgreSQL.
- ORM: Prisma.
- File storage: Cloudflare R2.
- Frontend deployment: Vercel.
- Backend deployment: Node.js-compatible hosting.

Requirements:

1. Connect the existing Express backend to Supabase PostgreSQL through Prisma.
2. Configure DATABASE_URL and DIRECT_URL using environment variables.
3. Use the Supabase connection pooler where appropriate.
4. Use Prisma migrations to manage database schema changes.
5. Keep all database operations inside the Node.js backend.
6. Never expose database credentials in frontend code.
7. Implement proper database relationships, indexes, constraints and transactions.
8. Preserve all existing Evora Invite functionality.
9. Configure production and development environments separately.
10. Add database connection handling and error logging.
11. Document database setup, migrations, backups and deployment.

Important:
Use Supabase as PostgreSQL hosting, not as a replacement for my Express backend. Keep business logic, authorization, and sensitive operations inside Node.js.
