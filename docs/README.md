# EVORA INVITE — User Roles & Capabilities

This guide summarizes what **Admin** and **Customer** users can do in EVORA INVITE. For step-by-step workflows and API details, see:

- [Admin Workflow](./admin-workflow.md)
- [Customer Workflow](./customer-workflow.md)

---

## 1. What an Admin Can Do (`/admin`)

- **Monitor Platform Metrics (`Dashboard`)**: View total/active customers, total/draft events, published invitations, total RSVPs, pending payments, total USD revenue, and analytics charts.
- **User Management (`User Management`)**: View all `ADMIN` and `CUSTOMER` accounts, create new users with an assigned role, switch user roles (`ADMIN` ↔ `CUSTOMER`), activate/suspend accounts, and delete non-admin accounts.
- **Roles & Permissions (`Roles & Permissions`)**: View live counts per role (`ADMIN`, `CUSTOMER`) and review the platform permission matrix.
- **Manage Customers (`Customers`)**: Browse registered customers, inspect customer details, activate or deactivate accounts, and delete customer accounts.
- **Oversee All Events (`Events`)**: Search and filter all customer events by status (`ALL`, `DRAFT`, `PUBLISHED`, `ARCHIVED`) and open published `/i/:slug` invitation links.
- **Manage Templates (`Templates`)**: Create, edit, and organize invitation templates and categories.
- **Verify Payments (`Payments`)**: Review customer payment records and update statuses (`PENDING`, `PAID`, `FAILED`, `REFUNDED`).
- **Configure Platform Settings (`Settings`)**: Update `siteName`, `supportEmail`, `defaultCurrency`, `allowPublicRegistration`, and `maintenanceMode`.
- **Review Audit Logs (`Audit Logs`)**: Track platform activity (`USER_REGISTERED`, `USER_LOGIN`, `PASSWORD_CHANGED`, etc.).

---

## 2. What a Customer Can Do (`/dashboard`)

- **Account & Sign-In (`/register`, `/login`)**: Register a customer account, sign in with **email, phone number, or username (`fullName`)**, and switch between English (`EN`) and Khmer (`ខ្មែរ`).
- **Create & Switch Events**: Create multiple events (selecting event type, title, host names, date, and venue) and switch between them from the workspace sidebar.
- **Customize & Publish Invitations (`Invitation Studio`)**:
  - Choose a template and set language mode (`EN`, `KM`, or `BILINGUAL`).
  - Edit English and Khmer display names, event date/time, and venue details.
  - Preview changes live on a mobile frame and publish/copy a unique `/i/:slug` link.
- **Manage Guests & RSVPs (`Guests & RSVP`)**: Add guests by side (`GROOM`, `BRIDE`, `FAMILY`, `FRIEND`, `VIP`, `OTHER`) and track RSVP responses (`ATTENDING`, `DECLINED`, `PENDING`), seat counts, and guest wishes.
- **Track Gifts & Budget (`Gifts & Budget`)**: Record cash or item gifts (`USD` / `KHR`) and track event expenses (`PLANNED`, `PARTIAL`, `PAID`).
- **Share with Guests (`/i/:slug`)**: Guests open the invitation link directly in any mobile browser—no login or app download required—to read details in Khmer/English and submit RSVPs.
