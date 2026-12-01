# Y3NCHAT Design Tokens

## Color System

### Primary Colors
```
Primary Teal
  HEX:  #14b8a6
  RGB:  20, 184, 166
  HSL:  173°, 79%, 40%
  Usage: Primary buttons, links, highlights, focus states

Primary Dark (Hover)
  HEX:  #0d9488
  RGB:  13, 148, 136
  HSL:  173°, 84%, 32%
  Usage: Hover states, pressed buttons, active elements

Primary Very Dark
  HEX:  #0a7366
  RGB:  10, 115, 102
  HSL:  173°, 84%, 25%
  Usage: Darker hover, focus-within states
```

### Neutral Colors
```
White
  HEX:  #ffffff
  RGB:  255, 255, 255
  Usage: Backgrounds, cards, input fields

Off-White / Very Light Gray
  HEX:  #f9fafb
  RGB:  249, 250, 251
  Usage: Section backgrounds, photo upload area

Light Gray
  HEX:  #f5f5f5
  RGB:  245, 245, 245
  Usage: Hover backgrounds, secondary backgrounds

Lighter Gray
  HEX:  #f0f0f0
  RGB:  240, 240, 240
  Usage: Dividers, borders, section separators

Gray Border
  HEX:  #ddd
  RGB:  221, 221, 221
  Usage: Input borders, light borders

Dark Gray
  HEX:  #999999
  RGB:  153, 153, 153
  Usage: Placeholder text, secondary labels

Text Gray
  HEX:  #666666
  RGB:  102, 102, 102
  Usage: Secondary text, helper text

Text Dark
  HEX:  #1a1a1a
  RGB:  26, 26, 26
  Usage: Primary text, headings, labels
```

### Status Colors
```
Error Red
  HEX:  #ef4444
  RGB:  239, 68, 68
  HSL:  0°, 84%, 60%
  Usage: Error messages, validation errors, delete actions

Light Error
  HEX:  #fecaca
  RGB:  254, 202, 202
  HSL:  0°, 100%, 89%
  Usage: Error backgrounds, light error indicators

Success Green
  HEX:  #22c55e
  RGB:  34, 197, 94
  HSL:  142°, 71%, 45%
  Usage: Success messages, success indicators, confirm actions

Light Success
  HEX:  #dcfce7
  RGB:  220, 252, 231
  HSL:  142°, 71%, 93%
  Usage: Success backgrounds, light success indicators

Warning Orange
  HEX:  #f59e0b
  RGB:  245, 158, 11
  HSL:  38°, 92%, 50%
  Usage: Warning messages, cautionary actions

Info Blue
  HEX:  #3b82f6
  RGB:  59, 130, 246
  HSL:  217°, 92%, 60%
  Usage: Informational messages (future use)
```

### Semantic Color Tokens
```
Color.Primary        = #14b8a6 (Teal)
Color.PrimaryHover   = #0d9488 (Dark Teal)
Color.PrimaryActive  = #0a7366 (Very Dark Teal)

Color.TextPrimary    = #1a1a1a (Dark)
Color.TextSecondary  = #666666 (Gray)
Color.TextTertiary   = #999999 (Lighter Gray)

Color.BgPrimary      = #ffffff (White)
Color.BgSecondary    = #f9fafb (Off-white)
Color.BgTertiary     = #f5f5f5 (Light Gray)

Color.BorderLight    = #f0f0f0 (Lighter Gray)
Color.BorderDefault  = #ddd (Gray Border)

Color.Error          = #ef4444 (Red)
Color.ErrorBg        = rgba(239, 68, 68, 0.1) (Light Red)
Color.ErrorBorder    = #fecaca (Very Light Red)

Color.Success        = #22c55e (Green)
Color.SuccessBg      = rgba(34, 197, 94, 0.1) (Light Green)
Color.SuccessBorder  = #dcfce7 (Very Light Green)
```

---

## Typography System

### Font Family
```
Primary Stack:
  font-family: -apple-system,
               BlinkMacSystemFont,
               'Segoe UI',
               'Roboto',
               'Oxygen',
               'Ubuntu',
               'Cantarell',
               'Fira Sans',
               'Droid Sans',
               'Helvetica Neue',
               sans-serif;

Monospace (for codes):
  font-family: 'Courier New', monospace;
```

### Font Sizes
```
Display Large    32px
Display Medium   28px
Display Small    24px

Heading 1        24px
Heading 2        20px
Heading 3        18px

Body Large       16px
Body Regular     16px
Body Small       14px

Label            14px
Helper           12px
Tiny             11px

Code/Mono        16px (monospace)
```

### Font Weights
```
Thin             100
Extralight       200
Light            300
Regular          400 (default)
Medium           500
Semibold         600
Bold             700
Extrabold        800
Black            900
```

### Typography Scales
```
Display (Heading 1)
  Size:   32px
  Weight: 700 (Bold)
  Height: 1.2 (38.4px)
  Usage:  Page titles, main headings

Heading 2
  Size:   24px
  Weight: 700 (Bold)
  Height: 1.3 (31.2px)
  Usage:  Form titles, section headings

Heading 3
  Size:   20px
  Weight: 700 (Bold)
  Height: 1.3 (26px)
  Usage:  Subheadings, component titles

Body Large
  Size:   16px
  Weight: 400 (Regular)
  Height: 1.5 (24px)
  Usage:  Main body text, button text

Body Regular
  Size:   16px
  Weight: 400 (Regular)
  Height: 1.5 (24px)
  Usage:  Form input text, descriptions

Label
  Size:   14px
  Weight: 600 (Semibold)
  Height: 1.4 (19.6px)
  Usage:  Form labels, tags, chips

Helper
  Size:   12px
  Weight: 400 (Regular)
  Height: 1.5 (18px)
  Usage:  Helper text, hints, errors, descriptions

Tiny
  Size:   11px
  Weight: 400 (Regular)
  Height: 1.5 (16.5px)
  Usage:  Timestamps, metadata, small labels

Code
  Size:   16px (Monospace)
  Weight: 400 (Regular)
  Height: 1.6 (25.6px)
  Usage:  Verification codes, technical text
```

---

## Spacing System

### Base Unit
```
1 unit = 4px

Scale:
  xs  =  4px   (1 unit)
  sm  =  8px   (2 units)
  md  = 16px   (4 units)
  lg  = 24px   (6 units)
  xl  = 32px   (8 units)
  2xl = 48px   (12 units)
  3xl = 64px   (16 units)
```

### Component Spacing
```
Button Padding
  Small:   10px 16px
  Medium:  14px 20px (default)
  Large:   16px 24px

Input Padding
  Vertical:   12px
  Horizontal: 14px

Card Padding
  Small:  16px
  Medium: 20px
  Large:  24px

Section Padding
  Top:    24px
  Bottom: 24px
  Sides:  24px

Field Gaps
  Between inputs:   16px
  Between sections: 20px
  Between items:    12px

Page Margins
  Top:    20px
  Bottom: 20px
  Sides:  24px
```

### Common Spacing Patterns
```
Form Section
  Title margin bottom:     8px
  Field gap:              16px
  Section border spacing: 20px top + 20px bottom

Card
  Padding:          24px
  Internal gaps:    16px

List Item
  Padding:          12px 16px
  Gap between:      8px

Header
  Padding:          16px 24px (compact)
  Padding:          20px 24px (spacious)
```

---

## Border Radius

### Scale
```
None         0px
XSmall       4px
Small        6px
Medium       8px
Large       12px
XLarge      16px
Full        50%
```

### Usage
```
Tiny Elements       4px   (small buttons, badges)
Input Fields        8px   (text inputs, selects)
Small Cards        8px   (notification cards)
Large Cards       12px   (main content cards)
Circular          50%    (avatars, circular buttons)
Buttons            8px   (all button types)
```

---

## Shadow System

### Shadow Scale
```
Shadow.None
  box-shadow: none;

Shadow.XSmall
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

Shadow.Small
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

Shadow.Medium
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

Shadow.Large
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

Shadow.XLarge
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);

Shadow.2XLarge
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);

Shadow.Button
  box-shadow: 0 2px 8px rgba(20, 184, 166, 0.2);

Shadow.ButtonHover
  box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);
```

### Component Usage
```
Buttons
  Default:  Shadow.Button
  Hover:    Shadow.ButtonHover
  Active:   Shadow.Small

Cards
  Default:  Shadow.Medium
  Hover:    Shadow.Large

Popovers
  Default:  Shadow.XLarge

Inputs
  Default:  None
  Focus:    Shadow.XSmall (subtle)
  Error:    Shadow.XSmall (subtle)
```

---

## Stroke / Border Width

```
Thin      1px   (default for all borders)
Medium    2px   (emphasis, focus)
Thick     3px   (strong focus outline)
```

### Border Usage
```
Input Borders
  Default:  1px solid #ddd
  Focus:    1px solid #14b8a6
  Error:    1px solid #ef4444

Button Borders
  Default:  1px solid #ddd (secondary only)
  Hover:    1px solid #bbb

Focus Outline
  Width:    3px
  Offset:   2px
  Color:    #14b8a6
  Style:    solid
```

---

## Transition / Animation

### Duration Tokens
```
Ultra-Fast   50ms
Fast         100ms
Quick        150ms
Standard     200ms (default)
Moderate     300ms
Slow         500ms
Slower       800ms
Slowest      1200ms
```

### Easing Functions
```
Linear
  transition-timing-function: linear;
  Used for: Rotations, constant speed animations

Ease-In
  transition-timing-function: cubic-bezier(0.4, 0, 1, 1);
  Used for: Elements moving out

Ease-Out
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
  Used for: Elements moving in, appears

Ease-In-Out
  transition-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  Used for: Smooth two-way transitions
```

### Animation Tokens
```
Spin
  animation: spin 0.8s linear infinite;
  Used for: Loading spinners

Bounce
  animation: bounce 0.6s ease-out;
  Used for: Success animations, entrances

Fade-In
  animation: fadeIn 0.3s ease-out;
  Used for: Modal opens, element appears

Slide-In
  animation: slideInRight 0.3s ease-out;
  Used for: Page transitions
```

### Transition Patterns
```
Button Hover
  transition: all 0.2s ease;
  Properties: background, color, shadow, transform

Input Focus
  transition: all 0.2s ease;
  Properties: border-color, box-shadow, background

Color Change
  transition: color 0.2s ease;

Transform
  transition: transform 0.3s ease;
```

---

## Z-Index Scale

```
Default / Auto    auto
Dropdown Content  100
Sticky Header     101
Modal Backdrop    200
Modal Content     201
Tooltip           300
Notification      400
```

---

## Breakpoint Scale

```
Mobile First
  xs    = 0px       (mobile default)
  sm    = 480px     (small mobile)
  md    = 768px     (tablet)
  lg    = 1024px    (small desktop)
  xl    = 1280px    (desktop)
  2xl   = 1536px    (large desktop)

Current Implementation
  Mobile   < 480px
  Tablet   480px - 768px
  Desktop  > 768px
```

### Responsive Classes
```
Mobile Only
  @media (max-width: 479px)

Tablet and Up
  @media (min-width: 480px)

Desktop Only
  @media (min-width: 768px)
```

---

## Component Specifications

### Button Component
```
Primary Button
  Background:        #14b8a6
  Color:             white
  Padding:           14px 20px
  Border Radius:     8px
  Font Size:         16px
  Font Weight:       600
  Shadow:            0 2px 8px rgba(20, 184, 166, 0.2)
  Transition:        all 0.2s ease
  
  Hover State
    Background:      #0d9488
    Shadow:          0 4px 12px rgba(20, 184, 166, 0.3)
    Transform:       translateY(-1px)
  
  Active State
    Transform:       translateY(0)
  
  Disabled State
    Opacity:         60%
    Cursor:          not-allowed

Secondary Button
  Background:        white
  Border:            1px solid #ddd
  Color:             #666
  Padding:           14px 20px
  Border Radius:     8px
  Transition:        all 0.2s ease
  
  Hover State
    Background:      #f5f5f5
    Border Color:    #bbb
  
  Active State
    Transform:       scale(0.98)
```

### Input Component
```
Text Input
  Border:            1px solid #ddd
  Border Radius:     8px
  Padding:           12px 14px
  Font Size:         16px
  Background:        white
  Color:             #1a1a1a
  Placeholder:       #999
  Transition:        all 0.2s ease
  
  Focus State
    Border Color:    #14b8a6
    Box Shadow:      0 0 0 3px rgba(20, 184, 166, 0.1)
    Background:      white
  
  Error State
    Border Color:    #ef4444
    Background:      rgba(239, 68, 68, 0.03)
  
  Disabled State
    Background:      #f5f5f5
    Color:           #999
    Cursor:          not-allowed
```

---

## Opacity / Transparency

```
Opaque              100% (default)
Mostly Opaque       95%
Very Slight         90%
Slight              80%
Moderate            60%
Half-Transparent    50%
Mostly Transparent  30%
Very Transparent    10%
Almost Clear        5%
Transparent         0%
```

### Usage
```
Disabled Elements      60%
Hover Overlay         20%
Icon Secondary        70%
Placeholder Text      50%
Disabled Input BG     100% (but lighter color)
Focus Shadow          10%
Error Background      10%
Success Background    10%
```

---

## Code Examples

### Using Design Tokens in CSS
```css
.button-primary {
  padding: 14px 20px;           /* Medium padding */
  background-color: #14b8a6;    /* Color.Primary */
  color: white;
  border: none;
  border-radius: 8px;           /* Medium radius */
  font-size: 16px;              /* Body Large */
  font-weight: 600;             /* Semibold */
  box-shadow: 0 2px 8px rgba(20, 184, 166, 0.2); /* Shadow.Button */
  transition: all 0.2s ease;    /* Standard transition */
  cursor: pointer;
}

.button-primary:hover {
  background-color: #0d9488;    /* Color.PrimaryHover */
  box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3); /* Shadow.ButtonHover */
  transform: translateY(-1px);  /* Slight lift */
}
```

### Using Design Tokens in React
```typescript
const styles = {
  button: {
    padding: '14px 20px',
    backgroundColor: '#14b8a6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 600,
    boxShadow: '0 2px 8px rgba(20, 184, 166, 0.2)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
};
```

---

## Mobile Adjustments

### Font Size Reduction
```
Desktop   →   Mobile
32px      →   28px
24px      →   20px
20px      →   18px
16px      →   16px (maintain minimum)
14px      →   13px
12px      →   11px
```

### Padding Reduction
```
Desktop   →   Mobile
24px      →   16px
20px      →   16px
16px      →   12px
14px      →   12px
```

### Spacing Reduction
```
Desktop   →   Mobile
20px      →   16px
16px      →   12px
12px      →   8px
```

---

## Accessibility Tokens

### Color Contrast Ratios (WCAG AA)
```
Text on Background    ≥ 4.5:1
Large Text           ≥ 3:1
UI Components        ≥ 3:1
Disabled Elements    ≥ 3:1
```

### Focus Indicators
```
Width:    3px
Offset:   2px
Color:    #14b8a6
Style:    solid
Visible:  On all interactive elements
```

### Touch Targets
```
Minimum Width:    44px
Minimum Height:   44px
Spacing Between:  8px minimum
```

---

## Export Format

### CSS Variables
```css
:root {
  --color-primary: #14b8a6;
  --color-primary-dark: #0d9488;
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #666;
  --color-bg-primary: #ffffff;
  --color-border: #ddd;
  --color-error: #ef4444;
  --color-success: #22c55e;
  
  --size-xs: 4px;
  --size-sm: 8px;
  --size-md: 16px;
  --size-lg: 24px;
  
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 50%;
  
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 2px 4px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 6px rgba(0, 0, 0, 0.1);
  
  --transition-fast: 0.15s ease;
  --transition-standard: 0.2s ease;
  --transition-slow: 0.3s ease;
}
```

---

## Version History

| Version | Date | Updates |
|---------|------|---------|
| 1.0.0 | 2024 | Initial design token system |

---

**Last Updated**: [Current Date]  
**Status**: Active  
**Maintenance**: Ongoing
