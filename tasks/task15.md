# Feature Implementation: Guest Invitation Management – EVORA INVITE

Implement a complete **Invite Friends / Guest Management** feature in the EVORA INVITE customer dashboard.

## 1. Main Objective

The event owner should be able to invite friends, family members, and other guests to their own event.

Each guest should receive a personalized digital invitation displaying:
- Event owner's chosen invitation template and branding.
- Guest's name.
- Event name and details.
- A unique invitation URL.
- A unique QR code for event check-in.

## 2. Customer Dashboard UI

Add a new menu item:

**Guest Invitations**

Create a modern, clean dashboard with:

### Overview Cards
- Total Guests
- Invitations Sent
- Confirmed Guests
- Pending Responses
- Checked-in Guests

### Guest Management Table

Columns:
- Guest Name
- Phone Number
- Email (optional)
- Invitation Code
- Invitation Status
- RSVP Status
- Check-in Status
- Actions

Actions:
- View Invitation
- Edit Guest
- Copy Invitation Link
- Share Invitation
- Download QR Code
- Delete Guest

Add search, filters, and pagination.

## 3. Add Guest Functionality

Create an Add Guest form with:
- Full Name (required)
- Phone Number
- Email (optional)
- Guest Group (Family, Friends, Colleagues, VIP, Other)
- Number of Seats
- Personal Message (optional)

Allow customers to add guests individually or import multiple guests using CSV.

## 4. Personalized Invitation

When the customer creates a guest, automatically generate:

- A unique guest ID.
- A unique invitation token.
- A unique invitation URL.
- A unique QR code.

Example:

Guest: Dara Sok

Invitation URL:
`https://evorainvite.com/invite/unique-token`

The public invitation page should display:

"You are Invited!"

"Dear Dara Sok,"

Followed by the event owner's selected invitation template, event information, and RSVP button.

The guest's name must appear automatically without changing the original event owner's invitation template.

## 5. QR Code System

Each guest must have a different QR code.

The QR code should contain a secure invitation URL or token.

Implement:
- Download QR code as PNG.
- Display QR code in the guest's invitation.
- Verify QR code when scanned.
- Prevent unauthorized or duplicate check-in.
- Record check-in date and time.

Only authorized event staff or the event owner can check in guests.

## 6. Invitation Sharing

Provide sharing options:
- Telegram
- Facebook Messenger
- Copy Link
- WhatsApp
- Download Invitation Image

The owner should be able to send each guest their personal invitation link.

Do not automatically send messages without user confirmation.

## 7. RSVP System

Guests can open their invitation and respond:

- Accept Invitation
- Decline Invitation

If accepting, allow them to confirm the number of attendees, within the allocated seat limit.

Update the event owner's dashboard automatically when a guest responds.

## 8. Guest Invitation Design

Design the public invitation page to:
- Match the selected invitation template.
- Display the guest's name prominently.
- Support Khmer and English.
- Work on mobile, tablet, and desktop.
- Include event location, date, and time.
- Include RSVP functionality.

Do not create a separate unrelated design. Reuse the existing invitation template system.

## 9. Database Requirements

Create appropriate database tables and relationships.

Suggested tables:

**guests**
- id
- event_id
- full_name
- phone
- email
- guest_group
- allocated_seats
- invitation_token
- invitation_status
- rsvp_status
- confirmed_seats
- checked_in_at
- personal_message
- created_at
- updated_at

Use a unique invitation token for every guest.

Add proper foreign keys, indexes, validation, and authorization.

## 10. Security and Permissions

- Customers can only manage guests belonging to their own events.
- Never expose private guest information publicly.
- Public invitation pages should use secure, unguessable tokens.
- Only authorized users can access guest management.
- Validate RSVP seat limits.
- Prevent duplicate check-ins.

## 11. Technical Requirements

- Follow the existing EVORA INVITE project architecture.
- Reuse existing authentication, event management, and template components.
- Use the existing database and backend technology.
- Do not create duplicate tables or duplicate functionality.
- Implement real API integration, not static sample data.
- Include loading, success, empty, and error states.
- Keep the UI consistent with the existing EVORA INVITE design.

## 12. Implementation Process

Before coding:
1. Inspect the existing project structure.
2. Review the existing customer dashboard, events, templates, authentication, and database schema.
3. Identify reusable components and existing APIs.
4. Plan the database changes and API endpoints.

Then implement the feature step by step.

Do not break existing functionality. Ensure the complete workflow works from adding a guest to sharing a personalized invitation and scanning their QR code at the event.