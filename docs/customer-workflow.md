# Customer Workflow (`EVORA INVITE`)

## Overview

The Customer Workspace (`/dashboard`) lets authenticated users create events, customize bilingual digital invitations, publish unique `/i/:slug` links, manage guests and RSVPs, and track gifts and expenses. Access is protected by `ProtectedRoute` (`frontend/src/components/auth/ProtectedRoute.jsx`) and JWT authentication on the backend.

## 1. Account & Sign-In Flow

- **Register (`/register`)**: Create a `CUSTOMER` account with `fullName`, `email`, optional `phone`, and `password` (minimum 6 characters).
- **Log In (`/login`)**: Sign in using **email, phone number, or username (`fullName`)** and password.
- **Language Support**: Switch between English (`EN`) and Khmer (`ខ្មែរ`) via `LanguageContext`.

## 2. Managing Events (`/dashboard`)

Implemented in `frontend/src/pages/DashboardPage.jsx` and `frontend/src/components/dashboard/EventWorkspace.jsx`:

1. **Create an Event**: Click `+ New Event`, choose an event type (`eventTypes` from `/api/events/types`), and enter title, host names, event date, and venue name.
2. **Select an Event**: Pick any event from the left sidebar to load its invitation, guests, RSVPs, gifts, and expenses.

## 3. Workspace Tabs

### Invitation Studio (`invitation`)
- Choose a template from published templates (`/api/templates`).
- Set language mode (`EN`, `KM`, or `BILINGUAL`).
- Edit English & Khmer display names (`coupleEn`, `coupleKm`), event date/times, and venue details.
- Preview live changes on the mobile preview frame.
- Toggle publish state and copy the public invitation URL (`/i/:slug`).

### Guests & RSVP (`guests`)
- Add and organize guests by side (`GROOM`, `BRIDE`, `FAMILY`, `FRIEND`, `VIP`, `OTHER`).
- Track RSVP responses (`ATTENDING`, `DECLINED`, `PENDING`), seat counts, and guest wishes submitted from the public invitation page.

### Gifts & Budget (`budget`)
- Record cash or item gifts (`CASH`, `ITEM`) in `USD` or `KHR`.
- Track planned, partial, and paid event expenses (`PLANNED`, `PARTIAL`, `PAID`).

## 4. Public Guest Experience (`/i/:slug`)

- Implemented in `frontend/src/pages/PublicInvitationPage.jsx`.
- Guests open `/i/:slug` directly in any mobile browser—**no login or app download required**.
- Guests can switch between Khmer and English (for bilingual invitations), view event details, and submit their RSVP online.
