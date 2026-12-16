# Evora Invite – Backend Architecture Upgrade

Update my existing Evora Invite project to use a modern backend architecture with Node.js, Express.js, PostgreSQL, and Prisma ORM.

## 1. Project Technology Stack

**Frontend**
- React + Vite
- Tailwind CSS
- Lucide React
- Framer Motion

**Backend**
- Node.js
- Express.js
- REST API
- JWT authentication
- bcrypt for password hashing
- Prisma ORM

**Database**
- PostgreSQL
- Prisma migrations

**File Storage**
- Cloudflare R2 for invitation images, uploaded photos, and media.

## 2. Important Requirements

- Keep the existing Evora Invite branding and Lavender Dream visual theme.
- Preserve existing frontend pages, components, layouts, and functionality.
- Do not unnecessarily redesign the UI.
- Do not delete existing features.
- Replace mock data and localStorage-based business data with real backend API integration.
- Keep frontend and backend code separated.
- Use environment variables for sensitive configuration.
- Write clean, reusable, maintainable code.

## 3. User Roles and Authentication

Implement three access levels:

**Admin**
- Manage customers.
- Manage invitation templates.
- Manage all events and invitations.
- Manage payments and subscriptions.
- View platform statistics.
- Manage platform settings.

**Customer**
- Register and log in.
- Manage their profile.
- Create and manage multiple events.
- Select and customize invitation templates.
- Manage guests and RSVP responses.
- Manage gift records and event expenses.
- Preview and publish invitations.
- Manage payments and membership plans.

**Public Guest**
- Open published invitations using unique URLs.
- View event information.
- Submit RSVP responses.
- View permitted event details without logging in.

Implement secure authentication, password hashing, JWT access control, role-based authorization, and protected API routes.

## 4. Database Design

Create normalized PostgreSQL tables using Prisma:

- User
- Event
- EventType
- Template
- Invitation
- Guest
- RSVP
- Payment
- Subscription
- GiftRecord
- Expense
- Media
- ActivityLog

Database relationships:

- One customer can create multiple events.
- Each event belongs to one customer.
- Each event can have an invitation.
- Each invitation uses a template.
- Each event can have multiple guests.
- Each guest can submit an RSVP.
- Each event can have multiple gift records and expenses.
- Each customer can have payment records and subscriptions.
- Each event and invitation must be protected from unauthorized access.

Use appropriate primary keys, foreign keys, unique constraints, indexes, timestamps, and database transactions where necessary.

## 5. Multiple Events Per Customer

This is a core business requirement.

One customer account must support multiple events, for example:
- Wedding
- Engagement
- Birthday
- Anniversary
- Graduation
- Other celebrations

Each event must have independent:
- Event details
- Invitation design
- Guest list
- RSVP records
- Gift records
- Expenses
- Publishing status
- Unique public invitation URL

Do not limit a customer to one event.

## 6. Invitation Management

Implement:
- Template selection.
- Invitation customization.
- Event information editing.
- Image and media uploading.
- Live invitation preview.
- Draft saving.
- Publishing and unpublishing.
- Unique public invitation URL.
- Mobile-responsive public invitation pages.

Each published invitation should have a unique, shareable URL.

## 7. Guest and RSVP Management

Customers should be able to:
- Add guests manually.
- Edit and delete guest information.
- Organize guests.
- Track RSVP responses.
- View attendance statistics.
- Export guest information.

Public guests should be able to submit their RSVP without creating an account.

## 8. API Structure

Organize REST APIs into separate route modules:

- /api/auth
- /api/users
- /api/events
- /api/templates
- /api/invitations
- /api/guests
- /api/rsvps
- /api/payments
- /api/subscriptions
- /api/gifts
- /api/expenses
- /api/media
- /api/admin

Use controllers, services, middleware, validation, and centralized error handling.

## 9. Security

Implement:
- Password hashing using bcrypt.
- JWT authentication.
- Role-based authorization.
- Request validation.
- Rate limiting.
- Secure CORS configuration.
- Environment variable protection.
- File upload validation.
- Ownership verification for customer resources.
- Secure public invitation access.

Never expose passwords, secret keys, or sensitive payment information.

## 10. Project Structure

Organize the project clearly:

evora-invite/
- frontend/
  - src/
    - components/
    - pages/
    - layouts/
    - services/
    - hooks/
    - contexts/
    - assets/
- backend/
  - prisma/
    - schema.prisma
    - migrations/
  - src/
    - config/
    - controllers/
    - services/
    - routes/
    - middleware/
    - validators/
    - utils/
    - app.js
    - server.js
  - .env.example

## 11. Development Instructions

Work with the existing project instead of creating an unrelated new application.

First:
1. Inspect the existing project structure.
2. Identify the existing frontend features and mock data.
3. Review the existing pages and workflows.
4. Plan how to connect the frontend to the new backend.
5. Design the PostgreSQL database schema.
6. Implement the backend and Prisma migrations.
7. Integrate existing frontend features with the REST APIs.
8. Test authentication, permissions, event creation, invitation publishing, and RSVP submission.

Do not generate fake success responses or leave important functionality as placeholders.

Provide clear setup instructions, including:
- Installing dependencies.
- Creating the PostgreSQL database.
- Configuring environment variables.
- Running Prisma migrations.
- Starting the backend.
- Starting the frontend.

**Final goal:** Transform Evora Invite into a functional, secure, scalable multi-event e-invitation platform while preserving its existing design and features.


# best structure folder and file as well