# Evora Invite – Complete Admin Control System

Implement a comprehensive Admin Control Panel for Evora Invite using the existing React frontend, Node.js + Express backend, PostgreSQL database, and Prisma ORM.

## Admin Dashboard
Create a professional dashboard showing:
- Total registered customers.
- Total events created.
- Published and unpublished invitations.
- Total transactions.
- Total revenue.
- Active subscriptions.
- Recent customer registrations.
- Recent payments.
- Platform activity overview.

## Customer Management
- View all customers.
- Search and filter customers.
- View customer profiles and event history.
- Activate, suspend, or deactivate accounts.
- View customer subscription status.
- View customer payment history.
- Manage customer account status.

## Event Management
- View all customer events.
- Filter by event type and status.
- View event details and owners.
- Monitor event creation and publication.
- Manage inappropriate or reported content.
- Suspend or restore event publication when authorized.

## Invitation and Template Management
- Create invitation templates.
- Edit existing templates.
- Delete or archive templates.
- Manage template categories.
- Configure template availability.
- Feature selected templates.
- Preview templates before publishing.

## Payment Management
- View all transactions.
- Verify payment status.
- Review payment references.
- Manage refunds and payment disputes.
- Track revenue.
- Generate financial reports.

Never mark a payment as successful without verified payment-provider confirmation or authorized manual verification.

## Subscription Management
- Create and edit membership plans.
- Configure prices and durations.
- Set event creation limits.
- Set template access permissions.
- Configure premium features.
- Manage subscription status.
- View subscription history.

## Promotion Management
- Create discount codes.
- Configure discount percentages or fixed amounts.
- Set expiration dates.
- Limit promotional usage.
- Enable and disable promotions.

## Notification Management
- Send announcements to customers.
- Notify customers about payments.
- Send subscription expiration reminders.
- Send platform maintenance announcements.

## Reports and Analytics
- Customer growth.
- Event creation statistics.
- Invitation publication statistics.
- Monthly revenue.
- Subscription performance.
- Payment reports.
- Export reports to CSV.

## Admin Accounts and Permissions
Implement:
- Super Admin: Full platform access.
- Admin: Configurable administrative permissions.
- Staff: Limited assigned permissions.

Use backend role-based access control and permission middleware. Never rely on frontend-only authorization.

## Audit Logs
Record important operations:
- Admin login.
- Customer suspension.
- Payment verification.
- Template modification.
- Event publication changes.
- Subscription modifications.
- Admin account and permission changes.

Each log should include the administrator, action, affected record, timestamp, and relevant details.

## Platform Settings
Allow authorized administrators to configure:
- Platform name and logo.
- Contact information.
- Supported languages (Khmer and English).
- Currency.
- Payment configuration.
- Default invitation settings.
- Platform maintenance mode.

## Technical Requirements
- React + Vite admin interface.
- Node.js + Express REST API.
- PostgreSQL + Prisma ORM.
- Secure JWT authentication.
- Backend authorization and permission checks.
- Input validation and centralized error handling.
- Database transactions for sensitive operations.
- Responsive desktop and mobile layouts.

## Important Rules
1. Preserve the existing Evora Invite customer dashboard and public website.
2. Build the admin panel as a separate protected application area.
3. Do not mix customer and administrator permissions.
4. Use real PostgreSQL data, not mock statistics.
5. Protect all administrative API endpoints.
6. Do not delete existing functionality.
7. Inspect the existing project before implementation.
8. Implement features incrementally and test each module.

Final goal: Build a complete platform-owner control center for managing Evora Invite as a commercial multi-event e-invitation business.