# EVORA INVITE — Complete Customer Dashboard UI & Workflow

## 1. Project Overview

Improve and complete the existing EVORA INVITE Customer Dashboard.

EVORA INVITE is a digital invitation platform by DIGITX TECHNOLOGY. Customers use the platform to create beautiful digital invitations for weddings, engagements, birthdays and other special occasions.

The customer dashboard must provide everything needed to create, customize, publish and manage invitations.

IMPORTANT:
- Work with my existing project.
- Do not rebuild the application from scratch.
- Inspect the existing frontend, backend, database schema, API services and components before making changes.
- Preserve existing authentication, API integrations, routes and working features.
- Reuse existing data structures and endpoints wherever possible.
- Do not create fake functionality, mock API responses or unnecessary duplicate components.
- If a feature requires a missing backend endpoint, identify and implement the necessary backend functionality.

---

# 2. Design Direction

Create a premium, elegant, modern SaaS customer dashboard.

Design inspiration:
- Modern wedding platforms.
- Premium event planning applications.
- Clean SaaS dashboards.
- Elegant editorial wedding websites.

### Color Palette

- Primary: #8B72C7
- Primary Dark: #7057AA
- Background: #F8F7FB
- Sidebar: #FFFFFF
- Cards: #FFFFFF
- Main Text: #24212B
- Secondary Text: #85818F
- Border: #EEEAF2
- Success: #16A34A
- Warning: #D99A35
- Danger: #DC5656

Use:
- Inter for English.
- A suitable Khmer font such as Battambang or Kantumruy Pro.
- Consistent spacing and typography.
- Rounded cards (12–16px).
- Subtle shadows.
- Clean icons using Lucide React.

Avoid:
- Excessive gradients.
- Excessive animations.
- Oversized typography.
- Too many colors.
- Generic AI-generated dashboard appearance.
- Unnecessary decorative elements.

The interface should feel elegant, trustworthy and easy to use.

---

# 3. Main Customer Layout

Create a responsive dashboard layout with:

### Sidebar Navigation

WORKSPACE
1. Overview
2. My Events
3. Invitation Studio
4. Guests & RSVP
5. Gifts & Budget

ACCOUNT
6. My Payments
7. My Profile
8. Settings

Sidebar requirements:
- EVORA INVITE logo.
- DIGITX TECHNOLOGY branding.
- Active navigation indicator.
- Lucide icons.
- Customer profile at the bottom.
- Logout button.
- Collapsible sidebar on smaller screens.

### Top Header

Include:
- Current page title.
- Breadcrumb navigation.
- Event switcher.
- Language switcher (EN / ខ្មែរ).
- Notification icon.
- Customer profile dropdown.

---

# 4. Overview Dashboard

Create a personalized welcome dashboard.

### Welcome Section
- Greeting using the customer's name.
- Short helpful message.
- Create New Event button.

### Statistics Cards
- Total Events.
- Published Invitations.
- Total Guests.
- RSVP Responses.
- Upcoming Events.

### Current Events Section

Display event cards containing:
- Event cover image.
- Event title.
- Event type.
- Host names.
- Event date.
- Publication status.
- Invitation URL.
- Quick actions.

Actions:
- Open Event.
- Edit Event.
- Open Invitation Studio.
- View Invitation.
- Copy Invitation Link.

### Upcoming Event Countdown

Display a beautiful countdown for the next upcoming event:
- Days.
- Hours.
- Minutes.
- Seconds.

### Recent Activity

Show:
- Event created.
- Invitation updated.
- Invitation published.
- New RSVP received.
- Payment completed.

Use actual customer data from the backend.

---

# 5. My Events

This section manages multiple customer events.

### Event List

Support:
- Grid and list views.
- Search events.
- Filter by event type.
- Filter by Draft, Published and Archived.
- Sort by creation date and event date.

### Create New Event

Create a clean step-by-step form.

Step 1: Event Type
- Wedding.
- Engagement.
- Birthday.
- Anniversary.
- Other.

Step 2: Basic Information
- Event title.
- Host names.
- English display names.
- Khmer display names.

Step 3: Event Schedule
- Event date.
- Start time.
- End time.
- Optional multiple ceremony schedules.

Step 4: Venue
- Venue name.
- Full address.
- Google Maps location or URL.

Step 5: Confirmation
- Review information.
- Save as draft.
- Create event.

### Event Management

Customers can:
- Create multiple events.
- Edit event information.
- Switch between events.
- Duplicate an event.
- Archive events.
- Delete events with confirmation.

Each event must have independent invitation, guest, RSVP, gift and budget records.

---

# 6. Invitation Studio

This is the most important feature of EVORA INVITE.

Create a premium invitation editor with a live mobile preview.

### Step 1: Choose Template

Display a visual template gallery.

Include:
- Template preview images.
- Template names.
- Categories.
- Free and Premium labels.
- Search and filtering.
- Template details.
- Preview before selection.

Only display published and available templates.

### Step 2: Language Settings

Support:
- English (EN).
- Khmer (KM).
- Bilingual (EN + KM).

Allow customers to enter English and Khmer content independently.

### Step 3: Customize Invitation

Allow customers to edit:

- Couple names.
- English names.
- Khmer names.
- Event date and time.
- Venue name.
- Venue address.
- Google Maps URL.
- Invitation message.
- Host information.
- Ceremony schedules.
- Contact information.

### Step 4: Photos and Media

Allow customers to:
- Upload couple photos.
- Upload cover images.
- Create a photo gallery.
- Reorder gallery images.
- Remove uploaded images.

Validate image formats and file sizes.

### Step 5: Design Customization

Depending on template capabilities, support:
- Theme colors.
- Typography options.
- Background images.
- Decorative elements.
- Display options.
- Music upload or supported audio selection.

Do not allow editing of template elements that are not designed to be customizable.

### Step 6: Live Preview

Create a realistic mobile invitation preview.

Requirements:
- Preview changes immediately.
- Support mobile and desktop preview.
- Preview English, Khmer and bilingual versions.
- Preview animations where supported.
- Provide a full-screen preview.

### Step 7: Save and Publish

Actions:
- Save Draft.
- Preview Invitation.
- Publish Invitation.
- Unpublish Invitation, if supported.

Before publishing, validate all required event information.

After successful publishing:
- Generate a unique invitation slug.
- Create a public URL using the production domain.
- Display publication status.
- Allow copying and sharing the invitation URL.

---

# 7. QR Code Management

Automatically generate a QR code for every published invitation.

### QR Code Features

Display a QR Code section inside Invitation Studio and published invitation details.

Include:
- QR code preview.
- Download PNG.
- Download SVG.
- Copy invitation URL.
- Share invitation.
- Print-friendly QR layout.

Requirements:
- Encode the full public invitation URL.
- Use the same URL as the published invitation.
- QR code must remain valid while the invitation URL remains valid.
- Do not encode private customer information.
- Do not change the destination when downloading.
- Handle unpublished or archived invitations appropriately.

Use a reliable QR code library compatible with the existing frontend.

---

# 8. Guests & RSVP

Create a dedicated guest management interface.

### Guest Management

Allow customers to:
- Add guests manually.
- Edit guest details.
- Delete guests.
- Search guests.
- Import guests using CSV where supported.
- Categorize guests.

Guest categories:
- GROOM.
- BRIDE.
- FAMILY.
- FRIEND.
- VIP.
- OTHER.

### Guest Information

Fields:
- Guest name.
- Phone number.
- Category.
- Number of seats.
- Invitation status.
- Notes.

### RSVP Management

Track:
- ATTENDING.
- DECLINED.
- PENDING.

Display:
- Total invited guests.
- Confirmed guests.
- Declined guests.
- Pending responses.
- Total confirmed seats.

### RSVP Details

Display:
- Guest name.
- Response status.
- Number of attendees.
- Guest wishes.
- Submission date.

Public guests must be able to submit RSVP without creating an account.

Only the event owner should access their private guest records.

---

# 9. Gifts & Budget

Create a financial tracking section for each event.

### Gifts Management

Support:
- Cash gifts.
- Physical gifts.
- Gift giver name.
- Gift description.
- Amount.
- Currency (USD / KHR).
- Date received.
- Notes.

Display:
- Total cash gifts.
- Total physical gifts count.
- Gift history.

### Expense Management

Allow customers to:
- Add expenses.
- Edit expenses.
- Delete expenses.
- Categorize expenses.
- Record planned expenses.
- Record partial payments.
- Record completed payments.

Expense statuses:
- PLANNED.
- PARTIAL.
- PAID.

Display:
- Total planned expenses.
- Total paid expenses.
- Remaining balance.
- Gift and expense summaries.

Keep all financial records private to their event owner.

---

# 10. My Payments

Create a payment history page.

Display:
- Transaction reference.
- Payment date.
- Description.
- Amount.
- Currency.
- Payment method.
- Payment status.

Statuses:
- PENDING.
- PAID.
- FAILED.
- REFUNDED.

Allow customers to:
- View payment details.
- View payment receipts.
- Check transaction status.
- Access available refund request functionality.

Do not allow customers to modify payment status themselves.

Payment verification must be handled by the backend or authorized payment gateway.

---

# 11. My Profile

Create a profile management page.

Include:
- Profile photo.
- Full name.
- Email.
- Phone number.
- Username.
- Password management.

Allow customers to:
- Update profile information.
- Change password.
- Upload profile photo.
- View account creation date.

Validate all updates through existing authentication APIs.

---

# 12. Settings

Create customer preferences.

### Language
- English.
- Khmer.

### Preferences
- Notification settings.
- Preferred currency (USD / KHR).
- Account security.
- Password change.
- Logout.

Do not expose admin-only platform settings here.

---

# 13. Notifications

Create a notification center.

Possible notifications:
- New RSVP received.
- Payment confirmed.
- Payment failed.
- Invitation published.
- Upcoming event reminder.
- Account security notification.

Include:
- Read/unread status.
- Mark as read.
- Mark all as read.
- Notification timestamps.

Only show notifications belonging to the authenticated customer.

---

# 14. Public Invitation Page

The public invitation page uses:

`/i/:slug`

This page is accessible without login.

Create a beautiful mobile-first invitation experience.

### Invitation Content

Depending on the selected template:
- Cover section.
- Couple names.
- Invitation message.
- Event date.
- Countdown.
- Ceremony schedule.
- Venue details.
- Google Maps directions.
- Couple photo gallery.
- RSVP form.
- Contact information.
- Optional background music.

### Public Guest Actions

Guests can:
- View the invitation.
- Switch English and Khmer.
- Open Google Maps directions.
- Submit RSVP.
- Enter their name.
- Select attendance status.
- Enter number of attendees.
- Leave wishes or messages.

Do not expose private gifts, budget, payment records or customer dashboard information.

---

# 15. Responsive Design

Desktop:
