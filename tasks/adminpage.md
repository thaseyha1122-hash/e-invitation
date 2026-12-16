Build a complete Template Management module inside the Evora Invite Admin Dashboard.

IMPORTANT:
This is an admin control system connected to the customer-facing All Templates page. Do not build a separate static template gallery.

ADMIN FEATURES:

1. Template Dashboard
- Total templates
- Published templates
- Draft templates
- Free templates
- Premium templates

2. Template Management
- Create new template
- Edit existing template
- Delete template with confirmation
- Publish and unpublish templates
- Search and filter templates
- Preview templates before publishing

3. Create / Edit Template Form
- Template name
- Description
- Category
- Cover image upload
- Template preview images
- Free or Premium pricing
- Template price
- Featured on homepage toggle
- Publication status
- Display order

4. Category Management
- Create categories
- Edit categories
- Delete categories
- Assign templates to categories

5. Customer Website Integration
- Published templates appear automatically on /templates.
- Draft and unpublished templates must never appear publicly.
- Featured templates appear in the homepage template section.
- Category filters use categories managed by admin.
- Changes made by admin should update the customer website using the database.
- Customers can preview published templates.
- Customers can select a template to start creating an invitation.

6. DATABASE
Use the existing backend and database architecture.
Create or update appropriate tables for:
- templates
- template_categories
- template_images

Include proper relationships, validation, timestamps, and image storage.

7. SECURITY
- Only authenticated administrators can manage templates.
- Customers can only view published templates.
- Validate uploaded image types and file sizes.
- Protect all admin API endpoints with authorization.

DESIGN:
- Modern, clean SaaS admin interface.
- Lavender Dream color palette.
- White cards, soft lavender backgrounds, clear typography.
- Responsive desktop and mobile layouts.
- Use reusable components and functional buttons.

Before implementation, inspect the existing project structure, authentication, database schema, API endpoints, and customer template page. Reuse existing functionality instead of creating duplicate systems.