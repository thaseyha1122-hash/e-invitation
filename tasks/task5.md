Update the database configuration for the Evora Invite project.

### 1. Environment Variables

Replace the PostgreSQL connection URL configuration with separate environment variables:

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=evora_invite
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD
DB_SSL=false

# JWT
JWT_SECRET=your-strong-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d

# Cloudflare R2 Storage
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=evora-invite-media
R2_PUBLIC_URL=https://media.evorainvite.com
```

### 2. Database Configuration
- Use the `pg` (node-postgres) package.
- Configure PostgreSQL using individual environment variables.
- Do not require users to manually enter a DATABASE_URL.
- Configure host, port, database name, username, and password separately.
- Support SSL configuration through `DB_SSL`.
- When `DB_SSL=false`, disable SSL for local PostgreSQL.
- When `DB_SSL=true`, enable secure SSL with certificate verification for hosted PostgreSQL.

### 3. Environment Support
- Development: localhost PostgreSQL, `DB_SSL=false`.
- Production: Supabase PostgreSQL or another hosted PostgreSQL provider, using its host, port, database name, username, password, and SSL settings.
- Keep development and production environment variables separate.
- Never hardcode database credentials.

### 4. Database Connection
- Create a centralized database configuration file, such as `src/config/database.js`.
- Use a reusable PostgreSQL connection pool.
- Add proper connection error handling.
- Test the database connection when the backend starts.
- Close the connection pool gracefully when the server shuts down.

### 5. Important Requirements
- Inspect the existing project before making changes.
- Preserve existing database tables, schema, relationships, migrations, API routes, and business logic.
- Update all existing database connection references to use the new configuration.
- Do not introduce duplicate database connections.
- Update `.env.example` with placeholder values.
- Ensure `.env` is included in `.gitignore`.
- If Prisma is already installed, do not break its migrations or existing ORM functionality. Explain any required Prisma configuration separately.

### 6. Final Verification
- Verify that the backend starts successfully.
- Verify that the local PostgreSQL connection works.
- Verify that SSL can be enabled for production.
- Report all modified files and any additional setup commands required.

Do not rebuild the project or change the UI. Focus only on database configuration and connection management.