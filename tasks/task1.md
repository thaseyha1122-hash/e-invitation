# EVORA INVITE
## Digital Invitations & Event Management Platform
**A Product by DigitX Technology**

### 1. Project Overview

Build a modern, responsive digital invitation and event management platform named **EVORA INVITE**, developed by DigitX Technology.

EVORA INVITE is designed primarily for the Cambodian market, allowing customers to create beautiful digital invitations for weddings, engagements, birthdays, and other special occasions.

The platform must support Khmer and English languages.

The product consists of three main experiences:

1. Public Website – Showcase the platform, promote invitation templates, and attract customers.
2. Customer Dashboard – Allow customers to create events, customize invitations, manage guests, track gifts, and manage event expenses.
3. Admin Dashboard – Allow administrators to manage customers, events, templates, orders, payments, and website settings.

The overall experience should feel elegant, trustworthy, premium, and easy to use.

**Important:** This is a real commercial product, not just a UI demonstration. Build a scalable architecture with proper database relationships, authentication, authorization, validation, and reusable components.

---

### 2. Technology Stack

Use the following technologies:

**Frontend**
- React 19
- Vite
- JavaScript (ES6+)
- Tailwind CSS v4
- React Router DOM
- Lucide React
- Framer Motion

**Backend and Database**
- Supabase PostgreSQL
- Supabase Authentication
- Supabase Row Level Security (RLS)

**File Storage**
- Cloudflare R2 for uploaded images, invitation photos, and other media.

**Deployment**
- Cloudflare Pages for the initial frontend deployment.
- Supabase for database and authentication.
- GitHub for version control.

Keep the architecture modular so the application can later move to VPS, cPanel, or another hosting provider without major restructuring.

Do not introduce unnecessary technologies or dependencies.

---

### 3. Brand Identity and Design System

**Brand name:** EVORA INVITE  
**Company:** DigitX Technology  
**Tagline:** Digital Invitations & Events

#### Main Color Palette — Lavender Dream

- Primary Lavender: #8F78A8
- Secondary Lavender: #C8B5D8
- Background: #F5EFF8
- Surface: #FFFFFF
- Dusty Pink: #D9C6D9
- Champagne Gold: #C6A66B
- Deep Plum: #403747

#### Design Direction

Create a premium and elegant visual identity.

The design should combine:
- Modern minimalism.
- Elegant floral details.
- Soft lavender accents.
- Sophisticated typography.
- Subtle shadows.
- Clean spacing.
- Delicate borders.
- Smooth transitions.

Avoid:
- Excessive gradients.
- Excessive rounded cards.
- Overused glassmorphism.
- Random decorative elements.
- Generic AI-generated dashboard appearance.
- Unnecessary animations.

#### Typography

English:
- Inter
- Plus Jakarta Sans

Khmer:
- Battambang
- Noto Sans Khmer

Use appropriate Khmer typography throughout the website and invitations.

Make sure Khmer text displays correctly on desktop and mobile.

#### Important Design Principle

The public website and dashboard should use EVORA INVITE branding.

However, individual invitation templates must support their own independent color palettes, typography, decorations, and layouts.

Do not force every wedding invitation to use lavender.

---

### 4. Public Website

Create a beautiful, responsive marketing website.

#### Navigation Bar
- EVORA INVITE logo.
- Home.
- Templates.
- Categories.
- Pricing.
- About Us.
- Language Switcher (KH / EN).
- Login.
- Get Started button.

The navbar should be clean, elegant, and responsive.

#### Homepage Sections

1. Hero Section
   - Main headline: "Make Your Special Moments Unforgettable."
   - Supporting description.
   - Primary CTA: Create Your Invitation.
   - Secondary CTA: Explore Templates.
   - Beautiful digital invitation mockups.
   - Elegant floral visual elements.

2. Featured Templates
   - Display popular invitation designs.
   - Show template previews.
   - Template name.
   - Category.
   - Price.
   - Preview button.
   - Use Template button.

3. Event Categories
   - Wedding.
   - Engagement.
   - Birthday.
   - Anniversary.
   - Other Events.

4. How It Works
   - Choose Your Template.
   - Customize Your Invitation.
   - Share With Your Guests.

5. Why Choose EVORA INVITE
   - Easy customization.
   - Mobile-friendly invitations.
   - Khmer and English support.
   - Easy sharing.
   - Event management tools.

6. Pricing Packages
   - Display available packages.
   - Package features.
   - Pricing.
   - Purchase CTA.

7. Customer Testimonials

8. Footer
   - Brand information.
   - Navigation links.
   - Contact information.
   - Social media links.
   - Copyright: © EVORA INVITE by DigitX Technology.

#### Template Gallery

Create a dedicated template gallery.

Include category filters:
- All.
- Traditional Khmer.
- Modern.
- Luxury.
- Floral.
- Minimalist.

Each template card must contain:
- Template thumbnail.
- Template name.
- Category.
- Price.
- Preview button.
- Use This Template button.

Provide search, filtering, and responsive grid layouts.

---

### 5. Authentication

Implement customer authentication using Supabase Auth.

Features:
- Customer registration.
- Login.
- Logout.
- Forgot password.
- Password reset.
- Protected customer routes.
- Protected administrator routes.

Use role-based authorization.

Roles:
- Customer.
- Administrator.

Never rely on frontend role checks alone for security. Enforce authorization through database policies and trusted backend operations.

---

### 6. Customer Dashboard

Create a modern, responsive dashboard with a sidebar navigation.

#### Sidebar

- Overview.
- My Events.
- My Invitations.
- Guest Management.
- RSVP Management.
- Gift Records (ចំណងដៃ).
- Expenses.
- Event Agenda.
- Templates.
- Account Settings.

#### Dashboard Overview

Display summary cards:

- Total Events.
- Total Invitations.
- Total Guests.
- Confirmed Guests.
- Total Gift Records.
- Total Expenses.

Also include:
- Recent events.
- Upcoming events.
- Recent guest responses.
- Quick actions.
- Event activity.

Use realistic sample data only for development previews. Production data must come from the database.

---

### 7. Event Management

Customers should be able to:

- Create events.
- View events.
- Edit events.
- Delete events.
- Save event drafts.
- Duplicate events.
- Manage multiple events.

Supported event types:
- Wedding.
- Engagement.
- Birthday.
- Anniversary.
- Other Events.

Each event should have its own information and invitation.

#### Create Event Wizard

Use a multi-step form with a progress indicator.

Step 1: Event Type
- Select event category.

Step 2: Main Information
- Bride's name.
- Groom's name.
- Event title.
- Event description.

Step 3: Family Information
- Bride's parents.
- Groom's parents.
- Additional family information.

Step 4: Date and Time
- Event date.
- Start time.
- End time.

Step 5: Venue
- Venue name.
- Full address.
- Google Maps location.
- Map link.

Step 6: Event Agenda
- Ceremony name.
- Start time.
- End time.
- Description.
- Display order.

Step 7: Photos
- Upload couple photos.
- Upload gallery photos.
- Select cover photo.

Step 8: Review
- Review all entered information.
- Edit previous steps.
- Save as draft.
- Continue to template selection.

Requirements:
- Form validation.
- Save progress.
- Previous and next navigation.
- Responsive design.
- Clear error messages.

Only show relevant fields for each event type.

---

### 8. Invitation Template Engine

This is one of the most important parts of EVORA INVITE.

Build a reusable invitation rendering system.

Customers should be able to:
- Browse templates.
- Preview templates.
- Select templates.
- Customize invitation content.
- Change supported colors.
- Upload and replace photos.
- Choose supported fonts.
- Add background music.
- Preview invitations on mobile and desktop.

Each template should have its own configuration and layout.

Do not build every invitation as a separate hardcoded page.

Use reusable template components with structured event data.

#### Invitation Features

Every published invitation should support applicable features:

1. Animated opening envelope.
2. Couple's names.
3. Wedding photos.
4. Invitation message in Khmer or English.
5. Parents' names.
6. Wedding date.
7. Countdown timer.
8. Ceremony schedule.
9. Venue information.
10. Google Maps button.
11. Background music.
12. Photo gallery.
13. RSVP form.
14. Contact information.

The invitation should be mobile-first because most guests will open it using smartphones.

---

### 9. Public Invitation URLs

Every published invitation must have a unique public URL.

Example:

evorainvite.com/invitation/sokha-dara

Requirements:
- No login required for guests.
- Public invitation page.
- Unique event slug.
- Responsive layout.
- Share through Telegram, Facebook, and other messaging apps.
- Support link previews with appropriate Open Graph metadata.
- Published, draft, and archived statuses.
- Allow customers to unpublish invitations.

Do not expose private customer dashboard information through public invitation pages.

---

### 10. Guest and RSVP Management

Customers should be able to manage their guests.

Guest information:
- Guest name.
- Phone number.
- Guest group.
- Number of attendees.
- Invitation status.
- RSVP status.
- Notes.

Features:
- Add guest.
- Edit guest.
- Delete guest.
- Search guests.
- Filter by group.
- Track invitation delivery.
- Track RSVP responses.
- View confirmed and declined guests.

Guests should be able to submit RSVP responses directly through the public invitation.

Support:
- Attending.
- Not attending.
- Number of attendees.
- Optional message.

Provide an RSVP summary in the customer dashboard.

---

### 11. Gift Records (ចំណងដៃ)

Create a dedicated gift management module.

Features:
- Record guest name.
- Gift amount.
- Gift type.
- Date received.
- Notes.

Allow customers to:
- Add gift records.
- Edit records.
- Delete records.
- Search and filter records.
- View total collected gifts.

Provide summary information:
- Total gift amount.
- Total gift records.
- Average gift amount.

Keep financial information private to the event owner and authorized administrators.

---

### 12. Expense Management

Create an event expense tracking module.

Features:
- Expense title.
- Category.
- Amount.
- Payment date.
- Payment status.
- Notes.

Suggested categories:
- Venue.
- Food and Drinks.
- Decoration.
- Photography.
- Clothing.
- Entertainment.
- Transportation.
- Other.

Display:
- Total expenses.
- Paid expenses.
- Unpaid expenses.
- Expense breakdown by category.

Use charts only when they improve understanding.

---

### 13. Event Agenda

Create an event schedule management module.

Features:
- Add agenda items.
- Edit agenda items.
- Delete agenda items.
- Set event time.
- Add descriptions.
- Change display order.

Agenda information should also be available to the invitation rendering system.

---

### 14. Admin Dashboard

Create a separate administrator dashboard.

#### Navigation

- Overview.
- Customer Management.
- Event Management.
- Template Management.
- Categories.
- Orders.
- Payments.
- Pricing Packages.
- Website Settings.
- Account Settings.

#### Admin Overview

Display:
- Total customers.
- Total events.
- Published invitations.
- Total orders.
- Revenue.
- Recent transactions.
- Recent registrations.

#### Customer Management
- View customers.
- Search customers.
- View customer details.
- Manage customer status.

#### Template Management
- Create templates.
- Edit templates.
- Delete templates.
- Upload thumbnails.
- Set categories.
- Set prices.
- Activate or deactivate templates.

#### Orders and Payments
- View orders.
- View payment status.
- Track transactions.
- Manage order status.
- Review payment records.

Only trusted server-side processes should verify payments or grant paid entitlements.

---

### 15. Database Architecture

Use Supabase PostgreSQL.

Design a normalized database with appropriate primary keys, foreign keys, indexes, timestamps, and constraints.

Suggested tables:

1. profiles
2. events
3. event_families
4. event_venues
5. event_agendas
6. event_photos
7. templates
8. template_categories
9. invitations
10. guests
11. rsvp_responses
12. gift_records
13. expenses
14. orders
15. payments
16. pricing_packages

Add additional tables where necessary for a clean and scalable architecture.

Requirements:
- Use UUID primary keys.
- Include created_at and updated_at where appropriate.
- Define proper relationships.
- Prevent unauthorized access.
- Use Supabase RLS.
- Ensure customers can only manage their own private event data.
- Public access should be limited to published invitation content and appropriate RSVP submissions.
- Protect financial and personal information.

Before implementing the database, create and document an ERD.

---

### 16. Storage Architecture

Use Cloudflare R2 for media storage.

Organize uploaded files by purpose:

- Customer profile images.
- Event photos.
- Invitation cover photos.
- Template thumbnails.
- Background music.

Requirements:
- Validate file types.
- Restrict file sizes.
- Generate safe object keys.
- Avoid exposing storage credentials.
- Use signed URLs or controlled access where appropriate.
- Keep customer uploads separated logically.

---

### 17. Responsive Design

The platform must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile phones.

Prioritize mobile-first design.

Public invitation pages should receive special attention because most guests will open them through Telegram or other mobile messaging applications.

Ensure:
- No horizontal overflow.
- Readable Khmer typography.
- Responsive navigation.
- Touch-friendly buttons.
- Proper image scaling.
- Responsive forms.
- Mobile dashboard navigation.

---

### 18. Security and Quality

Implement:
- Supabase authentication.
- Role-based access control.
- Row Level Security.
- Input validation.
- Protected routes.
- Secure file uploads.
- Environment variables.
- Safe payment verification.
- Error handling.
- Loading states.
- Empty states.
- Success notifications.

Never expose Supabase service-role keys, Cloudflare R2 secret keys, or payment credentials in frontend code.

Do not use localStorage as the primary database.

---

### 19. Development Guidelines

Follow these rules throughout development:

1. Build reusable components.
2. Keep components small and maintainable.
3. Separate UI, business logic, and database operations.
4. Use a clear folder structure.
5. Avoid duplicated code.
6. Use consistent naming conventions.
7. Write readable JavaScript.
8. Implement real functionality, not just buttons that look functional.
9. Do not hardcode production customer data.
10. Keep the application responsive.
11. Use reusable form components.
12. Handle loading, empty, error, and success states.
13. Test each major feature before moving forward.

Suggested folder structure:

src/
- assets/
- components/
- layouts/
- pages/
  - public/
  - auth/
  - customer/
  - admin/
  - invitation/
- features/
  - events/
  - templates/
  - guests/
  - rsvp/
  - gifts/
  - expenses/
  - agenda/
  - payments/
- hooks/
- contexts/
- services/
- lib/
- utils/
- routes/
- styles/

Keep the folder structure practical. Do not create unnecessary files or abstractions.

---

### 20. Development Roadmap

Develop the platform in the following order.

**Phase 1 — Foundation**
- Initialize React + Vite.
- Configure Tailwind CSS v4.
- Install required dependencies.
- Establish the design system.
- Create responsive layouts.
- Set up routing.

**Phase 2 — Public Website**
- Homepage.
- Navbar and footer.
- Template gallery.
- Template previews.
- Pricing page.
- About page.

**Phase 3 — Authentication**
- Register.
- Login.
- Password recovery.
- Protected routes.
- User roles.

**Phase 4 — Customer Dashboard**
- Dashboard layout.
- Overview.
- My Events.
- My Invitations.
- Account Settings.

**Phase 5 — Event Management**
- Event creation wizard.
- Event information.
- Family information.
- Venue.
- Agenda.
- Photos.

**Phase 6 — Invitation Engine**
- Template architecture.
- Template selection.
- Customization.
- Preview.
- Unique public invitation URLs.
- Publishing.

**Phase 7 — Event Management Features**
- Guest management.
- RSVP.
- Gift records.
- Expenses.
- Agenda.

**Phase 8 — Admin Dashboard**
- Customer management.
- Event management.
- Template management.
- Orders and payments.
- Website settings.

**Phase 9 — Payment Integration**
- Payment provider selection.
- Payment verification.
- Order management.
- Package entitlements.

**Phase 10 — Testing and Deployment**
- Responsive testing.
- Security testing.
- Database testing.
- Performance optimization.
- Production deployment.

---

### 21. Instructions for the AI Developer

Work as a senior full-stack developer and UI/UX designer.

Do not attempt to generate the entire platform in one response.

Start by:
1. Reviewing the project requirements.
2. Creating the project architecture.
3. Initializing the React + Vite application.
4. Configuring Tailwind CSS v4.
5. Installing the necessary dependencies.
6. Creating the brand design system.
7. Building the responsive public homepage.

After completing each phase:
- Explain what was implemented.
- List the files created or modified.
- Explain how to run the application.
- Identify anything that still needs implementation.
- Check for errors before continuing.

Do not move to the next major phase without ensuring the current phase works.

If an important technical decision is missing, explain the options and recommend the most practical approach.

**Final Product Vision:**

EVORA INVITE should become a professional Cambodian digital invitation and event management platform where customers can create beautiful invitations, share them with guests, and manage their special occasions in one place.

**Brand:** EVORA INVITE  
**Developed by:** DigitX Technology  
**Product Category:** Digital Invitations & Event Management  
**Primary Market:** Cambodia  
**Languages:** Khmer and English  
**Design Theme:** Lavender Dream  
**Mission:** Make every special moment easier to celebrate.