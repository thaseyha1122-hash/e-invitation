# EVORA INVITE — PUBLIC WEBSITE REDESIGN

## Project Direction

Redesign the existing Evora Invite public website into a premium digital invitation platform for Cambodia.

Brand: EVORA INVITE  
Company: BY DIGITX TECHNOLOGY  
Design direction: Modern Editorial Luxury  
Target audience: Cambodian couples, families, and people organizing celebrations.

The website should feel elegant, emotional, modern, and trustworthy.

IMPORTANT:
Inspect the existing project structure and components before making changes. Improve the existing React frontend. Do not create a separate demo application or remove existing functionality.

---

## 1. DESIGN SYSTEM

Use the following color palette consistently:

- Royal Purple: #76539A
- Lavender: #A889C5
- Soft Lavender: #F5EFF8
- Ivory: #FFFDF9
- Dark Plum: #30243A
- Champagne Gold: #C8A879
- Light Border: #E8DDEC
- White: #FFFFFF

Typography:
- Headings: Playfair Display or Cormorant Garamond.
- English body: Inter or DM Sans.
- Khmer headings: Noto Serif Khmer.
- Khmer body: Battambang or a suitable Khmer sans-serif.

Use elegant heading typography, comfortable body text, clear visual hierarchy, and consistent spacing.

Avoid:
- Excessive gradients.
- Overused purple backgrounds.
- Generic AI-generated illustrations.
- Excessive animations.
- Oversized text.
- Crowded layouts.
- Inconsistent card styles.

The design should resemble a premium wedding editorial website.

## 2. NAVBAR

Create a sticky, responsive navbar.

Left:
- Evora Invite logo.
- EVORA INVITE.
- Small subtitle: BY DIGITX TECHNOLOGY.

Center:
- Home
- Templates
- Events
- How It Works
- Pricing

Right:
- EN / ខ្មែរ language switcher.
- Dashboard button.

Design:
- Ivory or white background.
- Subtle bottom border.
- Transparent or soft background effect when appropriate.
- Elegant active navigation indicator.
- Smooth hover transitions.
- Mobile hamburger menu.

The Dashboard button should direct authenticated users to their customer dashboard and unauthenticated users to the appropriate login flow.

## 3. HERO SECTION

Create an impressive editorial-style hero section.

Left content:

Small label:
DIGITAL INVITATIONS FOR CAMBODIA

Main heading:
"Make Every Celebration Unforgettable."

Supporting description:
"Create beautiful digital invitations in Khmer or English. Share one simple link with your guests and manage RSVPs effortlessly."

Buttons:
- Create Your Invitation
- Explore Templates

Below the buttons, show three benefits:

- Khmer & English.
- One Shareable Link.
- Live RSVP Tracking.

Right visual:
- A premium wedding invitation card.
- A realistic smartphone mockup displaying the same invitation.
- Elegant floral lavender details.
- Ivory paper textures.
- Subtle champagne gold decoration.

The hero should immediately communicate what Evora Invite does.

## 4. FEATURED TEMPLATES

Section title:
"Find the Perfect Invitation"

Description:
"Beautifully designed invitations for the moments that matter."

Display 3-4 featured templates from the actual database.

Each template card:
- Large invitation preview image.
- Template name.
- Category.
- Price or Free label.
- Preview button.
- Use This Template button.

Include a Browse All Templates button linking to /templates.

IMPORTANT:
Only display published and featured templates.
Template content, prices, and images must come from the existing backend/API.
Do not hardcode template records.

## 5. OCCASIONS

Section title:
"Made for Every Celebration"

Categories:
- Wedding
- Engagement
- Birthday
- Anniversary
- Baby Shower
- Other Events

Use elegant image cards or refined icon cards.

Each category should link to the relevant filtered templates page.

## 6. HOW IT WORKS

Section title:
"Your Invitation in Three Simple Steps"

Step 01:
Choose Your Design.
Explore invitation templates and select your favorite.

Step 02:
Make It Yours.
Add names, Khmer and English details, event schedules, venue, and photos.

Step 03:
Share Your Invitation.
Publish your invitation link and track guest responses.

Use attractive illustrations, photography, or realistic UI mockups.

## 7. WHY EVORA INVITE

Section title:
"More Than Just an Invitation"

Create four feature sections:

Bilingual Experience:
Beautiful Khmer and English invitations with an easy language switcher.

Made for Mobile:
Responsive invitations that work beautifully on phones and desktops.

Live RSVP Management:
Track guest responses and attending seats in your customer dashboard.

Complete Event Management:
Manage guests, gifts, and event expenses in one workspace.

Use clean icons and short, easy-to-understand descriptions.

## 8. GUEST EXPERIENCE SHOWCASE

Create an interactive product showcase.

Display a realistic smartphone invitation preview.

Include feature highlights:
- Khmer and English language switching.
- RSVP submission.
- Event schedule.
- Venue and map.
- Photo gallery.

Add a button:
"Try Interactive Demo"

The demo should use a real published example invitation if available.

## 9. PRICING

Section title:
"Choose the Perfect Package"

Display three pricing cards:

Essential — $12
- One invitation.
- Mobile-ready template.
- Khmer and English support.
- Shareable custom link.

Celebration — $25
- Everything in Essential.
- Guest and RSVP management.
- Photo gallery.
- Countdown and map.

Premium — $45
- Everything in Celebration.
- Gift and expense tracking.
- CSV guest exports.
- Priority support.

Highlight Celebration as the popular package.

IMPORTANT:
Preserve existing pricing configuration and payment integration. If the backend contains different package prices, use the actual configured values rather than overwriting them with these examples.

## 10. FAQ

Create an accordion component.

Questions:
- Can I create invitations in Khmer and English?
- Do guests need to download an app?
- Can I manage multiple events?
- Can I edit an invitation after publishing?
- How do guests submit RSVPs?
- How do I make payments?
- Can I share my invitation through Telegram or Messenger?

Make the accordion interactive and responsive.

## 11. FINAL CTA

Create a visually impressive closing section.

Heading:
"Your Special Day Deserves a Beautiful Invitation."

Description:
"Start creating something memorable for the people you love."

Button:
"Create Your Invitation"

Use a lavender and ivory background with subtle floral imagery.

## 12. FOOTER

Left:
EVORA INVITE
BY DIGITX TECHNOLOGY

Description:
"Digital invitations and modern event management crafted in Cambodia."

Navigation:
- Home
- Templates
- Events
- How It Works
- Pricing
- FAQ

Contact:
- hello@evorainvite.com
- Phnom Penh, Cambodia.

Include social media links only when valid URLs are configured.

Copyright:
© 2026 EVORA INVITE. All rights reserved.

## 13. FUNCTIONAL REQUIREMENTS

- Preserve existing React architecture.
- Preserve backend/API integration.
- Preserve authentication and customer dashboard routes.
- Connect all CTA buttons to real application routes.
- Use actual published templates from the database.
- Use actual configured pricing.
- Implement working language switching.
- Ensure both English and Khmer content are translated.
- Make all navigation links functional.
- Implement responsive layouts for desktop, tablet, and mobile.
- Optimize image sizes and loading performance.
- Use reusable React components.
- Add proper loading and error states.
- Ensure accessibility and good color contrast.

## 14. RESPONSIVE DESIGN

Desktop:
- Wide editorial layout.
- Large hero composition.
- Three or four template columns.
- Generous whitespace.

Tablet:
- Two-column layouts where appropriate.
- Two template columns.

Mobile:
- Compact navigation.
- Single-column hero.
- Invitation mockup below the heading.
- Two-column template cards when space allows.
- Comfortable touch targets.
- No horizontal overflow.

## 15. FINAL QUALITY

The finished website should feel like a premium Cambodian wedding invitation brand.

Prioritize:
1. Beautiful first impression.
2. Clear explanation of the product.
3. Attractive invitation previews.
4. Easy navigation.
5. Clear pricing.
6. Strong conversion to Create Your Invitation.

Do not sacrifice usability for decoration.

Inspect the existing code and implement the redesign directly in the current project.