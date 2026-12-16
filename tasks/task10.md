Redesign the existing Evora Invite Customer Dashboard into a premium, modern Event Management Workspace.

IMPORTANT:
This is the CUSTOMER dashboard, not the Admin Dashboard. Improve the existing application without removing current functionality, database connections, routes, or API integrations.

DESIGN THEME:
- Lavender Dream.
- Primary: #8B79B9.
- Deep Purple: #6F5A9B.
- Background: #F7F4FA.
- Cards: #FFFFFF.
- Headings: #302544.
- Secondary text: #9589A8.
- Borders: #EAE4F1.
- Elegant typography and consistent spacing.
- Modern, minimal, premium wedding platform aesthetic.

1. TOP NAVIGATION
- Evora Invite logo.
- Workspace Overview.
- Language switch EN / ខ្មែរ.
- Customer profile.
- Sign Out.
- Responsive mobile navigation.

2. DASHBOARD HEADER
Title: Your Celebrations.
Subtitle: Manage your events and create beautiful invitations.
Primary button: + New Event.

3. STATISTICS
- Total Events.
- Live Invitations.
- Event Guests.
- Attending Seats.

Use real database values.

4. EVENT LIST
Display each event in a clean event card containing:
- Invitation cover preview.
- Event title.
- Event category.
- Event date.
- Venue.
- Publication status.
- Number of guests.
- Quick actions: Manage, Preview, Copy Link.

Support multiple events.

5. EVENT MANAGEMENT WORKSPACE
When a customer selects an event, open a dedicated event management page or workspace.

Create three main tabs:

A. INVITATION STUDIO
- Template selection.
- Template preview.
- English and Khmer display names.
- Language settings.
- Event date and time.
- Venue and location.
- Public invitation URL.
- Guest RSVP toggle.
- Save Changes.
- Publish / Unpublish.

B. GUESTS & RSVP
- Add and edit guests.
- Guest name and contact details.
- Send or copy invitation link.
- Track RSVP responses.
- Attending and declining status.
- Number of attending seats.
- Search and filter guests.

C. GIFTS & BUDGET
- Record gifts.
- Track gift contributors.
- Add expenses.
- Budget overview.
- Total gifts and expenses.

6. INVITATION PREVIEW
- Display a beautiful invitation preview.
- Support mobile and desktop preview.
- Khmer and English language preview.
- Open Invitation button.
- Preview must reflect the customer's saved event details and selected template.

7. USER EXPERIENCE
- Clear navigation and active tab states.
- Loading skeletons.
- Empty states for new customers.
- Confirmation dialogs.
- Toast notifications.
- Responsive mobile and desktop layouts.
- Accessible text sizes and color contrast.

FUNCTIONAL REQUIREMENTS:
- Connect all existing functionality to the actual backend.
- Save event changes to the database.
- Do not use hardcoded statistics.
- Ensure each customer can only access and manage their own events.
- Preserve existing public invitation URLs.
- Make all buttons and actions functional.

The final result should feel like a polished commercial wedding invitation platform with a simple workflow that non-technical customers can understand.