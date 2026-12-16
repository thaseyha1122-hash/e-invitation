Improve and standardize the typography system across the entire EVORA INVITE public website.

IMPORTANT: Support both English and Khmer languages with appropriate fonts, sizes, weights, spacing, and colors.

### ENGLISH FONTS
- Headings: Playfair Display.
- Body text: DM Sans.
- Navigation and buttons: DM Sans.

### KHMER FONTS
- Headings: Kantumruy Pro.
- Body text: Kantumruy Pro.
- Alternative Khmer font: Noto Sans Khmer.

Load fonts properly using Google Fonts or locally hosted font files.

### TYPOGRAPHY SCALE

Desktop:
- Hero heading: 64px.
- Section heading: 44px.
- Subheading: 24px.
- Card heading: 20px.
- Body: 16px.
- Navigation: 14px.
- Small labels: 12px.

Mobile:
- Hero heading: 40px.
- Section heading: 32px.
- Subheading: 20px.
- Card heading: 18px.
- Body: 15px.
- Navigation: 14px.

Adjust Khmer typography sizes when necessary to maintain balanced visual proportions. Do not blindly apply identical font sizes if Khmer text requires different line heights or spacing.

### TEXT COLORS
- Primary: #292431.
- Secondary: #51475A.
- Body: #716979.
- Muted: #9A8DA3.
- Lavender accent: #B9A2CB.
- Gold accent: #C5A66B.

### LANGUAGE SWITCHING
- When English is selected, use the English typography system.
- When Khmer is selected, automatically switch to the Khmer typography system.
- Apply language-specific line heights and letter spacing.
- Ensure Khmer characters render correctly without clipping.
- Maintain consistent font weights and visual hierarchy.

### IMPLEMENTATION
- Create reusable global typography styles.
- Use CSS variables for font families, sizes, weights, and colors.
- Avoid inconsistent inline font styling.
- Apply the typography system to navigation, headings, buttons, cards, pricing, FAQ, and footer.
- Preserve the existing language switch functionality.
- Do not modify unrelated application functionality.

The final result should have consistent, elegant, readable typography in both English and Khmer.