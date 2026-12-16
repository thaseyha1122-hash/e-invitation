Redesign the existing Evora Invite Admin Control Center into a professional, modern SaaS administration dashboard.

IMPORTANT:
Improve the existing UI. Do not rebuild the entire application or remove existing features, routes, API integrations, or database functionality.

DESIGN STYLE:
- Premium, clean, minimal SaaS dashboard.
- Lavender Dream color theme.
- Background: #F7F4FA.
- Sidebar: #FFFFFF.
- Primary: #8B79B9.
- Hover: #6F5A9B.
- Headings: #302544.
- Secondary text: #9589A8.
- Borders: #EAE4F1.
- Use consistent typography, spacing, icon sizes, and border radius.
- Avoid excessive gradients, oversized headings, and unnecessary decorative elements.

LAYOUT:

1. TOP BAR
- Evora Invite logo and ADMIN CONTROL CENTER branding.
- Customer View link.
- Public Site link.
- Admin profile.
- Sign Out action.

2. SIDEBAR
- Dashboard
- Customers
- Events
- Templates
- Payments
- Settings
- Audit Logs

Use Lucide icons, clear active states, and a collapsible sidebar.

3. DASHBOARD STATISTICS
Create responsive statistic cards for:
- Total Customers
- Total Events
- Published Invitations
- Total Revenue

Additional statistics:
- Total RSVPs
- Pending Payments
- Active Customers
- Draft Events

Use real database values. Do not hardcode statistics.

4. ANALYTICS
- Events created over time.
- Revenue overview.
- Customer registration trends.
- Use clean charts with readable labels and tooltips.

5. RECENT ACTIVITY
- Recent customer registrations.
- Recent events.
- Recent payments.
- Recent admin activities.

6. CUSTOMER MANAGEMENT
Replace the basic customer cards with a professional data table.
Columns:
- Customer
- Email
- Total Events
- Total Payments
- Account Status
- Registration Date
- Actions

Actions:
- View details
- View events
- View payments
- Suspend / Activate
- Delete with confirmation

7. TEMPLATE MANAGEMENT
Create a dedicated template administration page with:
- Add template
- Edit template
- Delete template
- Publish / Unpublish
- Free / Premium pricing
- Featured templates
- Image uploads
- Template preview

8. UX IMPROVEMENTS
- Responsive sidebar and mobile navigation.
- Loading skeletons.
- Empty states.
- Error messages.
- Confirmation dialogs.
- Toast notifications.
- Search, filters, and pagination.
- Consistent buttons and form styles.

FUNCTIONAL REQUIREMENTS:
- Preserve existing backend API connections.
- Use actual database data.
- Make every action functional.
- Apply role-based admin authorization.
- Do not use mock data when real API data is available.
- Maintain the existing application architecture.

The final result should feel like a polished commercial SaaS admin dashboard, not a generic dashboard template.