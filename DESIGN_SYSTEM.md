# Y3NCHAT Design System

## Visual Identity

### Logo & Branding
- **App Name**: Y3NCHAT
- **Primary Color**: Teal (#14b8a6)
- **Style**: Modern, clean, minimalist
- **Inspiration**: WhatsApp-like messaging app with custom branding

---

## Color Palette

### Primary Colors
```
Teal (Primary)       #14b8a6
Dark Teal (Hover)    #0d9488
Very Dark Teal       #0a7366
```

### Neutrals
```
White                #ffffff
Off-white            #f9fafb
Light Gray           #f5f5f5
Lighter Gray         #f0f0f0
Gray Border          #ddd
Text Gray            #666666
Text Dark            #1a1a1a
```

### Status Colors
```
Error Red            #ef4444
Light Error          #fecaca
Success Green        #22c55e
Light Success        #dcfce7
Warning Orange       #f59e0b
```

---

## Typography

### Font Stack
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
  'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
```

### Sizes & Weights
| Component | Size | Weight | Line Height |
|-----------|------|--------|-------------|
| Page Title | 24px | 700 | 1.2 |
| Form Title | 20px | 700 | 1.3 |
| Headline | 18px | 600 | 1.4 |
| Label | 14px | 600 | 1.4 |
| Body | 16px | 400 | 1.5 |
| Helper | 12px | 400 | 1.5 |
| Button | 16px | 600 | 1.5 |

---

## Spacing Scale

```
Base Unit: 4px

xs  =  4px   (0.25rem)
sm  =  8px   (0.5rem)
md  = 16px   (1rem)
lg  = 24px   (1.5rem)
xl  = 32px   (2rem)
2xl = 48px   (3rem)
```

### Common Uses
- **Card Padding**: 24px
- **Section Gap**: 20px
- **Field Gap**: 16px
- **Element Gap**: 12px
- **Button Padding**: 14px 20px
- **Input Padding**: 12px 14px

---

## Border Radius

```
Small   = 4px   (forms, small elements)
Medium  = 8px   (inputs, cards, buttons)
Large   = 12px  (large cards, containers)
Full    = 50%   (circular, avatars)
```

---

## Shadows

```css
/* Subtle */
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

/* Small */
box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

/* Medium */
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

/* Large */
box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);

/* Button Hover */
box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);
```

---

## Animations & Transitions

### Standard Duration
- **Quick**: 0.15s
- **Standard**: 0.2s
- **Moderate**: 0.3s
- **Slow**: 0.5s

### Easing
```css
ease-out:  cubic-bezier(0, 0, 0.2, 1);
ease-in:   cubic-bezier(0.4, 0, 1, 1);
ease:      cubic-bezier(0.4, 0, 0.6, 1);
linear:    linear;
```

### Common Animations
```css
/* Button Focus */
transition: all 0.2s ease;

/* Input Focus */
transition: all 0.2s ease;

/* Loading Spinner */
animation: spin 0.8s linear infinite;

/* Success Bounce */
animation: successBounce 0.6s ease-out;
```

---

## Component Specifications

### Input Field
```css
Padding:        12px 14px
Border:         1px solid #ddd
Border Radius:  8px
Font Size:      16px
Background:     white
Focus Border:   #14b8a6
Focus Shadow:   0 0 0 3px rgba(20, 184, 166, 0.1)
Error Border:   #ef4444
Placeholder:    #999
Disabled BG:    #f5f5f5
Disabled Text:  #999
```

### Primary Button
```css
Padding:        14px 20px
Background:     #14b8a6
Color:          white
Font Size:      16px
Font Weight:    600
Border Radius:  8px
Cursor:         pointer
Shadow:         0 2px 8px rgba(20, 184, 166, 0.2)
Hover BG:       #0d9488
Hover Shadow:   0 4px 12px rgba(20, 184, 166, 0.3)
Hover Transform: translateY(-1px)
Active:         no transform
Disabled:       opacity 0.6
```

### Secondary Button
```css
Padding:        14px 20px
Background:     white
Border:         1px solid #ddd
Color:          #666
Font Size:      16px
Font Weight:    600
Border Radius:  8px
Cursor:         pointer
Hover BG:       #f5f5f5
Hover Border:   #bbb
Active Scale:   0.98
Disabled:       opacity 0.6
```

### Form Label
```css
Font Size:      14px
Font Weight:    600
Color:          #1a1a1a
Margin Bottom:  6px
Display:        block
Required::after: '*' color #ef4444
```

### Error Message
```css
Padding:        12px 14px
Background:     rgba(239, 68, 68, 0.1)
Color:          #ef4444
Border Radius:  8px
Font Size:      14px
Display:        flex
Gap:            8px
Icon:           AlertCircle 18px
```

### Help Text
```css
Font Size:      12px
Color:          #999
Margin Top:     2px
Text Align:     left
```

---

## Mobile Considerations

### Viewport
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### Touch Targets
- Minimum height: 44px
- Minimum width: 44px
- Minimum padding between: 8px

### Safe Area
- Top margin: 20px (status bar)
- Bottom margin: 20px (home indicator on modern phones)

### Input Handling
- Font size ≥ 16px to prevent zoom on iOS
- Proper `type` attribute for keyboard type
- inputMode for numeric/tel inputs
- maxLength for predictable input

### Responsive Breakpoints
```css
Mobile:  < 480px
Tablet:  480px - 768px
Desktop: > 768px
```

---

## Accessibility

### WCAG 2.1 Compliance
- **Level AA** minimum standards
- Color contrast ratios:
  - Normal text: 4.5:1
  - Large text: 3:1
  - UI components: 3:1

### Key Elements
1. **Semantic HTML**
   - Proper heading hierarchy
   - Form elements with labels
   - Buttons vs links distinction

2. **Focus Indicators**
   - Visible focus outline
   - Minimum 2px width
   - 2px offset from element

3. **Alt Text & Labels**
   - All images have meaningful alt text
   - Form fields labeled properly
   - Error messages associated with fields

4. **Keyboard Navigation**
   - Tab order logical
   - All interactive elements keyboard accessible
   - No keyboard trap

---

## Image Guidelines

### Profile Photos
```
Format:        JPG, PNG
Max Size:      5MB
Recommended:   2MB or less
Aspect Ratio:  1:1 (square)
Min Resolution: 200x200px
Recommended:   400x400px
Display Size:  100px circular
Compression:   Moderate (maintain quality)
```

### Icons
```
Format:        SVG (preferred), PNG
Size:          24px - 48px
Color:         Teal (#14b8a6) or matching text
Stroke Width:  2px for outlines
Consistency:   All from lucide-react
```

---

## State Indicators

### Loading
```
Spinner Animation: 0.8s linear infinite
Color:            #14b8a6
Size:             16px
Display:          In button or inline
```

### Disabled
```
Opacity:          60%
Cursor:           not-allowed
No hover effects: Disabled
No click action:  Prevented
```

### Error
```
Border Color:     #ef4444
Background:       rgba(239, 68, 68, 0.03)
Text Color:       #ef4444
Icon:             AlertCircle
Message Font:     12px
```

### Success
```
Icon:             CheckCircle2 or Check
Color:            #22c55e
Background:       rgba(34, 197, 94, 0.1)
Animation:        Scale 0 → 1 (0.6s)
```

---

## Form Layout Patterns

### Two-Column Layout
```
Width < 480px:  Single column
Width ≥ 480px:  Two columns with gap
```

### Phone Number Input
```
Left:   Country Select (100px)
Gap:    8px
Right:  Phone Input (flex 1)
```

### Grouped Sections
```
Padding:  24px top/bottom
Border:   1px top + bottom
Title:    12px uppercase gray
Gap:      16px between items
```

---

## Responsive Type Scales

### Desktop
- Heading 1: 32px
- Heading 2: 24px
- Heading 3: 20px
- Body: 16px
- Small: 14px
- Tiny: 12px

### Mobile
- Heading 1: 28px
- Heading 2: 20px
- Heading 3: 18px
- Body: 16px (maintain minimum for iOS)
- Small: 13px
- Tiny: 11px

---

## Component Library

### Buttons
- Primary (Teal background, white text)
- Secondary (White background, bordered)
- Link (No background, underlined on hover)
- Icon Button (Square, 44px)
- Loading State (Spinner visible)

### Inputs
- Text Input
- Email Input
- Password Input
- Tel Input (phone)
- Select / Dropdown
- Textarea

### Feedback
- Toast Notifications
- Error Messages (inline)
- Success Messages
- Loading Indicators
- Modals/Dialogs

---

## Dark Mode (Future)

When implementing dark mode:

```css
/* Dark Mode Palette */
Background Dark:     #121212
Surface Dark:        #1e1e1e
Text Primary Dark:   #ffffff
Text Secondary Dark: #b0b0b0
Border Dark:         #333333
Teal Dark Mode:      #26d0ce (lighter for visibility)
```

---

## Internationalization

### Text Direction
- Currently LTR (Left-to-Right)
- Prepare for RTL (Right-to-Left) support
- Use flexbox/grid for flexible layouts

### Date & Time Formats
- Use Intl API for locale-aware formatting
- Provide user preference for 12/24 hour format

### Language Support
- English (primary)
- Prepare for Arabic, French, Swahili, etc.

---

## Performance Guidelines

### CSS Optimization
- Minimize animations
- Use CSS transforms and opacity for best performance
- Avoid expensive shadow effects on mobile
- Use GPU acceleration when needed

### Image Optimization
- Compress JPEGs to 70-80% quality
- Use WebP format where supported
- Implement lazy loading for large images
- Provide multiple sizes via srcset

### JavaScript Performance
- Debounce rapid state changes
- Memoize expensive computations
- Use React.memo for heavy components
- Implement code splitting for large bundles

---

## Testing Checklist

- [ ] All components render correctly at different screen sizes
- [ ] Focus states visible and logical tab order maintained
- [ ] Color contrast meets WCAG AA standards
- [ ] All interactive elements keyboard accessible
- [ ] Touch targets are at least 44x44px
- [ ] Forms validate and show helpful errors
- [ ] Loading and error states display clearly
- [ ] Animations are smooth on mobile devices
- [ ] No console errors or warnings
- [ ] Performance meets target metrics

---

## Documentation & Resources

### Internal References
- Component Usage: See component JSX files
- CSS Classes: See Auth.css
- Utilities: See utils/ folder

### External Standards
- WCAG 2.1 Guidelines: https://www.w3.org/WAI/WCAG21/quickref/
- Material Design: https://m3.material.io/
- Apple HIG: https://developer.apple.com/design/human-interface-guidelines/
- Tailwind Reference: https://tailwindcss.com/

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024 | Initial design system implementation |

---

**Last Updated**: [Current Date]  
**Status**: Active  
**Maintenance**: Ongoing
