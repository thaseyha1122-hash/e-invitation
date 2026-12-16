# EVORA INVITE — AI Coding Rules

**Product:** EVORA INVITE  
**Company:** DigitX Technology  
**Type:** Digital Invitations & Event Management  
**Stack:** React 19, Vite, Tailwind CSS v4, Supabase, Cloudflare R2.

## 1. General Development Rules

- Always inspect existing project files before making changes.
- Never delete or overwrite existing code without checking its purpose.
- Follow the existing project architecture.
- Build features incrementally.
- Do not generate the entire application in one step.
- Write clean, readable, maintainable code.
- Avoid unnecessary dependencies.
- Never leave non-functional buttons or placeholder actions in completed features.
- Do not pretend a feature is complete when it is only a UI mockup.

## 2. UI/UX Design Rules

- Follow the EVORA INVITE brand identity.
- Use the Lavender Dream design palette.
- Keep the interface elegant, premium, and modern.
- Avoid generic AI-generated SaaS designs.
- Avoid excessive gradients and glassmorphism.
- Avoid unnecessary animations and decorative elements.
- Maintain consistent spacing, typography, and component styles.
- Use Lucide React for icons.
- Use Framer Motion only when animation adds value.
- Prefer reusable components over duplicated UI.
- Ensure every page is responsive.

## 3. Color Rules

Use CSS variables for consistent colors.

- Primary: #8F78A8
- Secondary: #C8B5D8
- Background: #F5EFF8
- Surface: #FFFFFF
- Accent: #D9C6D9
- Gold: #C6A66B
- Text: #403747

Never introduce random colors without a design reason.

Invitation templates may have independent themes and color palettes.

## 4. Responsive Design Rules

- Follow mobile-first development.
- Support mobile, tablet, laptop, and desktop.
- Prevent horizontal overflow.
- Use responsive layouts and appropriate breakpoints.
- Ensure buttons and forms are touch-friendly.
- Test Khmer typography on mobile devices.
- Invitation pages must be optimized for smartphone screens.

## 5. React Rules

- Use functional components and React hooks.
- Use reusable components.
- Keep components focused on one responsibility.
- Separate business logic from UI.
- Avoid unnecessarily large components.
- Avoid duplicated state.
- Use stable keys when rendering lists.
- Use proper loading, error, and empty states.
- Avoid unnecessary useEffect.
- Never manipulate the DOM directly when React state can handle it.
- Use React Router for application navigation.

## 6. JavaScript Rules

- Use modern JavaScript (ES6+).
- Prefer const and let.
- Use async/await for asynchronous operations.
- Validate data before processing.
- Handle errors properly.
- Use meaningful variable and function names.
- Avoid deeply nested conditional logic.
- Avoid unnecessary abstractions.

## 7. Tailwind CSS v4 Rules

- Use Tailwind CSS v4 syntax.
- Do not use outdated Tailwind v3 configuration patterns unless explicitly required.
- Keep reusable styles consistent.
- Avoid excessive arbitrary values.
- Use CSS variables for brand colors.
- Keep responsive classes readable.
- Do not mix multiple styling systems unnecessarily.

## 8. Folder Structure Rules

Organize code by feature and responsibility.

- components: reusable UI components.
- layouts: public, customer, and admin layouts.
- pages: route-level pages.
- features: business feature modules.
- services: API and database operations.
- hooks: reusable custom hooks.
- contexts: shared application state.
- lib: external library configuration.
- utils: helper functions.
- styles: global styles and design tokens.

Do not place the entire application inside one file.

## 9. Supabase Rules

- Use Supabase for PostgreSQL and authentication.
- Keep database operations in service modules.
- Use environment variables.
- Never expose service-role keys in frontend code.
- Implement Row Level Security.
- Customers must only access their authorized private records.
- Validate data before inserting or updating.
- Use database constraints and foreign keys.
- Do not use localStorage as a replacement for the database.
- Never bypass authorization for convenience.

## 10. Cloudflare R2 Rules

- Use secure server-side or controlled upload operations.
- Never expose R2 secret credentials.
- Validate file type and size.
- Generate unique object keys.
- Organize uploaded media by event and purpose.
- Handle failed uploads correctly.

## 11. Authentication and Permissions

- Separate customer and administrator permissions.
- Protect private dashboard routes.
- Never trust frontend-only role checks.
- Enforce access permissions through Supabase RLS and trusted server-side operations.
- Public invitations must not expose private event management data.

## 12. Invitation Engine Rules

- Never hardcode every invitation template into separate application pages.
- Use reusable template components.
- Keep template configuration separate from event information.
- Support Khmer and English content.
- Allow templates to define their own colors and typography.
- Ensure invitation previews match published invitations.
- Optimize invitations for mobile.
- Each published invitation must have a unique URL.
- Guests must not need an account to view invitations.
- Only publish invitations that have passed required validation.

## 13. Database Rules

- Use UUID primary keys.
- Define proper relationships.
- Use foreign keys.
- Include timestamps.
- Use appropriate indexes.
- Avoid unnecessary duplicated data.
- Document database schema changes.
- Create migrations for database changes.
- Never modify production data without explicit authorization.

## 14. Code Quality and Security

- Never hardcode passwords, API keys, or secrets.
- Never commit .env files.
- Maintain a .env.example file without real credentials.
- Validate user input.
- Handle API errors.
- Avoid unsafe HTML rendering.
- Protect private customer information.
- Use secure payment verification.
- Do not claim payment success based only on frontend state.

## 15. AI Agent Working Rules

Before implementing any feature:

1. Inspect the relevant files.
2. Understand the existing architecture.
3. Identify which files need changes.
4. Explain the implementation approach when the task is substantial.
5. Implement only the requested feature.
6. Avoid unrelated modifications.
7. Run relevant checks and tests.
8. Report completed work and remaining issues.

If requirements are unclear, ask before making major architectural decisions.

Never invent existing files, database tables, API endpoints, or completed functionality.

Do not silently replace working implementations.

## 16. Completion Requirements

A feature is considered complete only when:

- The UI works.
- Responsive behavior is checked.
- Interactions work.
- Validation works.
- Error states are handled.
- Database operations work when applicable.
- Authorization is verified when applicable.
- No obvious console or build errors remain.

**Golden Rule: Build EVORA INVITE as a maintainable commercial product, not a temporary AI-generated prototype.**