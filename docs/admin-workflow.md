# Admin Workflow (`EVORA INVITE`)

## Overview

The Admin Control Center (`/admin`) is restricted to users with `role === "ADMIN"`. Access is enforced on both the frontend (`AdminRoute`) and backend (`authenticate` + `authorize("ADMIN")` in `backend/src/routes/adminRoutes.js`).

## How Admins Sign In

1. Go to `/login` (`frontend/src/pages/LoginPage.jsx`).
2. Sign in with **email, phone number, or username (`fullName`)** and password.
3. Users with `role === "ADMIN"` are automatically redirected to `/admin`.

## Admin Navigation & Capabilities

Defined in `frontend/src/pages/AdminPage.jsx`:

| Section | Tab ID | Purpose |
| --- | --- | --- |
| **Dashboard** | `dashboard` | Platform KPIs (`totalCustomers`, `activeCustomers`, `totalEvents`, `draftEvents`, `publishedInvitations`, `totalRsvps`, `pendingPaymentsCount`, `totalRevenueUsd`) and `AdminAnalytics` charts |
| **User Management** | `users` | View all users (`ADMIN` and `CUSTOMER`), create new accounts, assign/change roles, activate/suspend accounts, or delete customer accounts (`UserRoleManager`) |
| **Roles & Permissions** | `roles` | View live user counts per role (`ADMIN`, `CUSTOMER`) and the platform permission matrix (`UserRoleManager`) |
| **Customers** | `customers` | View registered customers, inspect customer details, toggle active status, or delete accounts (`CustomerTable`) |
| **Events** | `events` | Search and filter all customer events by status (`ALL`, `DRAFT`, `PUBLISHED`, `ARCHIVED`) and open published `/i/:slug` links |
| **Templates** | `templates` | Create, edit, and manage invitation templates and categories (`TemplateManager`) |
| **Payments** | `payments` | Review customer payment records and update payment statuses (`PENDING`, `PAID`, `FAILED`, `REFUNDED`) |
| **Settings** | `settings` | Manage general platform settings (`siteName`, `supportEmail`, `defaultCurrency`, `allowPublicRegistration`, `maintenanceMode`) |
| **Audit Logs** | `logs` | Inspect platform activity logs (`USER_REGISTERED`, `USER_LOGIN`, `PASSWORD_CHANGED`, etc.) |

## Backend Admin API Endpoints

Mounted at `/api/admin` (`backend/src/routes/adminRoutes.js`):

- `GET /api/admin/stats` — Platform summary metrics
- `GET /api/admin/users` — List all users (`ADMIN` & `CUSTOMER`)
- `POST /api/admin/users` — Create a new user with assigned role
- `PATCH /api/admin/users/:id/role` — Update a user's role (`ADMIN` / `CUSTOMER`)
- `GET /api/admin/customers` — List customers
- `GET /api/admin/customers/:id` — Customer detail view
- `PATCH /api/admin/customers/:id/status` — Activate/deactivate customer
- `DELETE /api/admin/customers/:id` — Remove customer
- `GET /api/admin/events` — List all events
- `GET /api/admin/payments` — List all payments
- `PATCH /api/admin/payments/:id/status` — Update payment status
- `GET /api/admin/settings` & `PUT /api/admin/settings` — Read/update platform settings
- `GET /api/admin/activity-logs` — List recent audit logs
