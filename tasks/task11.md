# EVORA INVITE — ALL TEMPLATES PAGE REDESIGN

Route: /templates

Redesign the existing All Templates page into a premium digital invitation collection marketplace for Evora Invite.

DESIGN DIRECTION:
Modern Editorial Luxury.

The page should feel like browsing an exclusive wedding invitation boutique, not a generic e-commerce store.

## 1. BRAND DESIGN

Use the existing Evora Invite identity.

Colors:
- Royal Purple: #76539A
- Lavender: #A889C5
- Soft Lavender: #F5EFF8
- Ivory: #FFFDF9
- Dark Plum: #30243A
- Champagne Gold: #C8A879
- Border: #E8DDEC
- White: #FFFFFF

Typography:
- English headings: Playfair Display or Cormorant Garamond.
- English body: Inter or DM Sans.
- Khmer: Noto Serif Khmer and Battambang.

Use elegant typography, premium invitation photography, subtle shadows, refined borders, and comfortable spacing.

## 2. NAVBAR

Reuse the existing public website navbar.

- Evora Invite logo.
- Home
- Templates (active)
- Events
- How It Works
- Pricing
- EN / ខ្មែរ
- Dashboard

Do not create another navbar.

## 3. HERO SECTION

Create a beautiful editorial hero section.

Small label:
THE EVORA COLLECTION

Main heading:
Find the Invitation That Feels Like You.

Description:
Browse our beautiful Khmer and English digital invitations, designed for every special occasion.

Include:
- Large search input.
- Sort dropdown.
- Beautiful invitation card mockup on the right.
- Subtle lavender floral decoration.
- Ivory background.

Keep the hero height balanced. Do not make it excessively tall.

## 4. OCCASION FILTER NAVIGATION

Create horizontal category navigation:

- All Templates
- Wedding
- Engagement
- Birthday
- Anniversary
- Baby Shower
- Other Events

Features:
- Active category uses royal purple background.
- Other categories use white backgrounds and subtle borders.
- Smooth filter transitions.
- Horizontal scrolling on mobile.

Categories must come from the existing database or configured category API.

## 5. TEMPLATE FILTER SIDEBAR

Create a filter sidebar on desktop.

Filters:

Occasion:
- All Occasions
- Wedding
- Engagement
- Birthday
- Anniversary
- Baby Shower
- Other Events

Style:
- Floral
- Traditional Khmer
- Minimal
- Luxury
- Modern
- Classic

Color:
- Lavender
- Ivory
- Gold
- Pink
- Green
- Blue
- Other

Price:
- All
- Free
- Premium

Include a Clear Filters button.

On mobile, turn the sidebar into a filter drawer or bottom sheet.

Only display filters supported by the actual template data.

## 6. TEMPLATE GALLERY

Display templates in a responsive grid:

- Desktop: 3 columns.
- Large desktop: optionally 4 columns if preview cards remain attractive.
- Tablet: 2 columns.
- Mobile: 2 columns where readable, otherwise 1 column.

Each template card must contain:

1. Large invitation preview image.
2. Template name.
3. Occasion category.
4. Free or Premium label.
5. Price when applicable.
6. Popular or New badge when configured.
7. Preview button.
8. Use This Template button.

Design cards with:
- White backgrounds.
- Rounded corners.
- Subtle borders.
- Elegant hover effects.
- Image zoom on hover.
- Consistent image ratios.
- Clear button hierarchy.

Avoid excessive card shadows.

## 7. TEMPLATE PREVIEW

When a customer clicks Preview:

Open a premium preview modal or dedicated preview route.

Include:
- Large invitation preview.
- Full invitation design.
- Khmer and English preview when supported.
- Desktop and mobile preview modes.
- Template name.
- Category.
- Pricing information.
- Use This Template button.

The preview should reflect the actual template design, not just display its thumbnail.

## 8. USE TEMPLATE WORKFLOW

When a customer clicks Use This Template:

- Check authentication.
- If not authenticated, redirect to login and preserve the selected template.
- If authenticated, start the event creation workflow.
- Create a draft event with the selected template.
- Allow the customer to enter event details.
- Redirect to their Event Studio.

Do not charge customers simply for previewing a template.

Use the existing payment and subscription rules for premium templates.

## 9. SEARCH AND SORTING

Search:
- Search by template name.
- Search by description.
- Search by category.

Sorting:
- Featured.
- Newest.
- Name A-Z.
- Price Low to High.
- Price High to Low.

Filters and search must work together.

Display the number of matching templates.

## 10. EMPTY STATES AND LOADING

Add:
- Template loading skeletons.
- Empty search results.
- No templates in selected category.
- Clear filters action.
- API error state with retry button.

## 11. DATABASE AND ADMIN INTEGRATION

IMPORTANT:

The customer-facing template page must use templates managed by the Admin Dashboard.

- Load published templates from the existing backend.
- Never show drafts or unpublished templates.
- Use admin-managed names, descriptions, images, categories, prices, and featured status.
- Respect admin display order.
- Update the public gallery when admin publishes or edits a template.
- Do not hardcode example templates as permanent records.
- Preserve existing API endpoints and database architecture.

## 12. BOTTOM CTA

Create a refined promotional section.

Heading:
Can't Find Your Style?

Description:
Explore our invitation collections and find a design that makes your celebration special.

Button:
Explore All Collections.

## 13. FOOTER

Reuse the existing public website footer.

EVORA INVITE
BY DIGITX TECHNOLOGY

Navigation:
Home, Templates, Events, How It Works, Pricing, FAQ.

Contact:
hello@evorainvite.com
Phnom Penh, Cambodia.

## 14. FINAL REQUIREMENTS

- Fully responsive.
- Working search.
- Working filters.
- Working sorting.
- Working preview.
- Working template selection.
- Real database integration.
- Khmer and English support.
- Reuse existing React components and routing.
- Preserve authentication and payment functionality.

First inspect the existing project, API, database, and template management module. Then implement the page directly into the existing application.

The result should feel like a premium Cambodian digital invitation marketplace.