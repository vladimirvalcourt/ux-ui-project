# Design System Documentation

**Single Source of Truth** for the application's design language, tokens, and component patterns.

---

## Table of Contents

1. [Color Palette](#color-palette)
2. [Typography Scale](#typography-scale)
3. [Spacing & Grid System](#spacing--grid-system)
4. [Component Standards](#component-standards)
5. [Shadow & Depth Guidelines](#shadow--depth-guidelines)
6. [Dark Mode Rules](#dark-mode-rules)
7. [Border Radius](#border-radius)
8. [Transitions & Animations](#transitions--animations)
9. [Accessibility](#accessibility)

---

## Color Palette

### Neutral Colors

Semantic neutral scale for backgrounds, text, and borders.

| Token | Hex Value | Usage |
|-------|-----------|-------|
| `neutral-50` | `#fafafa` | Lightest backgrounds |
| `neutral-100` | `#f5f5f5` | Subtle backgrounds, hover states |
| `neutral-200` | `#e5e5e5` | Borders, dividers (light mode) |
| `neutral-300` | `#d4d4d4` | Secondary borders |
| `neutral-400` | `#a3a3a3` | Placeholder text, disabled states |
| `neutral-500` | `#737373` | Tertiary text |
| `neutral-600` | `#525252` | Secondary text (light mode) |
| `neutral-700` | `#404040` | Borders (dark mode), secondary text |
| `neutral-800` | `#262626` | Dark backgrounds, primary text (dark mode) |
| `neutral-900` | `#171717` | Darkest backgrounds |
| `neutral-950` | `#0a0a0a` | Deepest black |

### Accent Colors

Sophisticated indigo accent system for primary actions, links, and highlights.

| Token | Hex Value | Usage |
|-------|-----------|-------|
| `accent-50` | `#eef2ff` | Lightest accent backgrounds |
| `accent-100` | `#e0e7ff` | Hover backgrounds, selected states |
| `accent-200` | `#c7d2fe` | Subtle accents |
| `accent-300` | `#a5b4fc` | Light accent elements |
| `accent-400` | `#818cf8` | Medium accent |
| `accent-500` | `#6366f1` | **Primary accent color**, focus rings |
| `accent-600` | `#4f46e5` | **Primary buttons**, active states |
| `accent-700` | `#4338ca` | Button hover states |
| `accent-800` | `#3730a3` | Deep accent |
| `accent-900` | `#312e81` | Darkest accent |

### Semantic Usage

```tsx
// Text colors
text-neutral-900 dark:text-neutral-100  // Primary text
text-neutral-600 dark:text-neutral-400  // Secondary text
text-neutral-400 dark:text-neutral-500  // Placeholder/disabled

// Backgrounds
bg-white dark:bg-neutral-900            // Surface backgrounds
bg-neutral-50 dark:bg-neutral-800       // Input fields, cards
bg-accent-50 dark:bg-accent-950/20      // Selected/highlighted states

// Borders
border-neutral-200 dark:border-neutral-700  // Standard borders
border-accent-500                           // Active/focus borders
```

---

## Typography Scale

Semantic typography system based on CSS custom properties defined in `src/index.css`.

### Type Scale

| Semantic Token | Size | Line Height | Letter Spacing | Weight | Usage |
|----------------|------|-------------|----------------|--------|-------|
| `display` | 32px | 1.2 | -0.5px | 700 | Hero sections, major headings |
| `h1` | 24px | 1.3 | -0.3px | 600 | Modal titles, page headers |
| `h2` | 20px | 1.35 | -0.2px | 600 | Section headers, subsections |
| `h3` | 18px | 1.4 | 0 | 500 | Card titles, group headers |
| `body-large` | 16px | 1.6 | 0 | 400 | Primary body text |
| `body` | 15px | 1.6 | 0 | 400 | Standard body text |
| `small` | 14px | 1.5 | 0 | 400 | Secondary information |
| `caption` | 13px | 1.4 | 0.2px | 500 | Labels, helper text |
| `micro` | 12px | 1.4 | 0.3px | 500 | Metadata, timestamps |

### Font Family

```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

### Usage Examples

```tsx
// Headings
<h1 className="text-h1 font-semibold">Modal Title</h1>
<h2 className="text-h2 font-semibold">Section Header</h2>
<h3 className="text-h3 font-medium">Card Title</h3>

// Body text
<p className="text-body">Standard paragraph text</p>
<p className="text-body-large">Important content</p>
<span className="text-small">Secondary info</span>

// Labels and metadata
<label className="panel-label">Form Label</label>
<span className="text-caption">Helper text</span>
<span className="text-micro">Timestamp</span>
```

### Font Weights

- **400 (Regular)**: Body text, descriptions
- **500 (Medium)**: Captions, micro text, labels
- **600 (Semibold)**: Headings, important UI elements
- **700 (Bold)**: Display text, emphasis

---

## Spacing & Grid System

### Spacing Scale (4px Grid)

All spacing follows a 4px base unit for consistency.

| Token | Value | Usage |
|-------|-------|-------|
| `space-xs` | 4px | Tight spacing, icon gaps |
| `space-sm` | 8px | Small gaps, padding |
| `space-md` | 12px | Moderate spacing |
| `space-lg` | 16px | Standard gap, padding |
| `space-xl` | 20px | Larger sections |
| `space-2xl` | 24px | Major section spacing |
| `space-3xl` | 32px | Layout margins |

### Tailwind Equivalents

```tsx
gap-1    // 4px
gap-2    // 8px
gap-3    // 12px
gap-4    // 16px
gap-5    // 20px
gap-6    // 24px
gap-8    // 32px

p-2      // 8px padding
p-3      // 12px padding
p-4      // 16px padding
p-6      // 24px padding

m-2      // 8px margin
m-4      // 16px margin
```

### Layout Principles

1. **Consistent Gaps**: Use `gap-4` (16px) as default spacing between elements
2. **Section Padding**: Use `p-6` (24px) for modal/card internal padding
3. **Element Spacing**: Use `space-y-4` or `space-y-5` for vertical stacks
4. **Grid Systems**: Use `grid-cols-2`, `grid-cols-3` with `gap-2` or `gap-3`

---

## Component Standards

### Buttons

#### Primary Button (`.btn-primary`)

```tsx
<button className="btn-primary">
  Primary Action
</button>
```

**Characteristics:**
- Background: `bg-accent-600`
- Text: White
- Padding: `px-6 py-2.5`
- Border radius: `rounded-md` (8px)
- Font: `text-sm font-medium`
- Shadow: `shadow-sm` → `shadow-md` on hover
- States: Hover (`bg-accent-700`), Active (`bg-accent-800 scale-[0.98]`)
- Focus: `focus-visible:ring-2 focus-visible:ring-accent-500`

#### Secondary Button (`.btn-secondary`)

```tsx
<button className="btn-secondary">
  Secondary Action
</button>
```

**Characteristics:**
- Background: Transparent
- Border: `border border-neutral-200 dark:border-neutral-700`
- Text: `text-neutral-700 dark:text-neutral-200`
- Padding: `px-5 py-2.5`
- Font: `text-body font-medium`
- Hover: `hover:bg-neutral-50 dark:hover:bg-neutral-800`
- Active: `active:bg-neutral-100 dark:active:bg-neutral-700 scale-[0.98]`

#### Icon Button (`.btn-icon`)

```tsx
<button className="btn-icon" aria-label="Action">
  <svg className="w-5 h-5">...</svg>
</button>
```

**Characteristics:**
- Padding: `p-2.5`
- Text: `text-neutral-500 dark:text-neutral-400`
- Hover: `hover:bg-neutral-100 dark:hover:bg-neutral-800`
- Active: `active:scale-95`

### Input Fields (`.input-field`)

```tsx
<input
  type="text"
  placeholder="Enter value"
  className="input-field"
/>
```

**Characteristics:**
- Background: `bg-white dark:bg-neutral-800`
- Border: `border border-neutral-200 dark:border-neutral-700`
- Padding: `px-3 py-2.5`
- Border radius: `rounded-md` (8px)
- Font: `text-body`
- Focus: `focus:ring-2 focus:ring-accent-500 focus:border-transparent`
- Hover: `hover:border-neutral-300 dark:hover:border-neutral-600`

### Color Inputs (`.color-input`)

```tsx
<input
  type="color"
  className="color-input w-10 h-10 cursor-pointer"
/>
```

**Characteristics:**
- Height: `h-10`
- Border radius: `rounded-md`
- No padding: `p-0.5`
- Cursor: `cursor-pointer`

### Form Labels (`.panel-label`)

```tsx
<label className="panel-label">Field Label</label>
```

**Characteristics:**
- Font: `text-caption font-medium`
- Color: `text-neutral-600 dark:text-neutral-400`
- Margin: `mb-2`

### Modals

```tsx
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
  <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-float-intense w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
    {/* Modal content */}
  </div>
</div>
```

**Structure:**
- **Container**: Fixed overlay with backdrop blur
- **Modal Box**: 
  - Background: `bg-white dark:bg-neutral-900`
  - Border radius: `rounded-xl` (12px)
  - Shadow: `shadow-float-intense`
  - Max width: Context-dependent (e.g., `max-w-4xl`)
  - Animation: `animate-in fade-in zoom-in-95 duration-200`

**Header:**
```tsx
<div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
  <h2 className="text-h1 font-semibold text-neutral-900 dark:text-neutral-100">Title</h2>
  <button className="btn-icon" aria-label="Close">
    <svg className="w-5 h-5">...</svg>
  </button>
</div>
```

**Footer:**
```tsx
<div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
  <button className="text-body text-neutral-600 dark:text-neutral-400 hover:text-red-600">
    Cancel
  </button>
  <button className="btn-primary">Confirm</button>
</div>
```

### Cards

```tsx
<div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-card hover:shadow-card-hover transition-shadow">
  <div className="p-4">
    {/* Content */}
  </div>
</div>
```

**Characteristics:**
- Background: `bg-white dark:bg-neutral-900`
- Border: `border border-neutral-200 dark:border-neutral-700`
- Border radius: `rounded-xl` (12px)
- Shadow: `shadow-card` → `shadow-card-hover` on hover
- Padding: Context-dependent (typically `p-4` or `p-6`)

### Panels & Sections

```tsx
<div className="panel-section">
  <div className="panel-header">
    <h3 className="text-h3 font-medium">Section Title</h3>
  </div>
  <div className="px-4 pb-5 space-y-4">
    {/* Section content */}
  </div>
</div>
```

**Panel Section (`.panel-section`):**
- Border bottom: `border-b border-neutral-200 dark:border-neutral-800`
- Last child: `last:border-b-0`

**Panel Header (`.panel-header`):**
- Padding: `px-4 py-4`
- Flex layout: `flex items-center justify-between`
- Hover: `hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40`

---

## Shadow & Depth Guidelines

Premium multi-layer shadow system using CSS custom properties for subtle depth.

### Shadow Levels

| Level | Class | CSS Variable | Usage |
|-------|-------|--------------|-------|
| 1 | `.shadow-card` | `--shadow-card` | Cards, surfaces |
| 2 | `.shadow-card-hover` | `--shadow-card-hover` | Hover states |
| 3 | `.shadow-float` | `--shadow-float` | Modals, dropdowns, floating panels |
| 4 | `.shadow-float-intense` | `--shadow-float-intense` | Important modals, overlays |

### Shadow Values

```css
/* Level 1: Cards and surfaces */
--shadow-card: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);

/* Level 2: Hover states */
--shadow-card-hover: 0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06);

/* Level 3: Modals and dropdowns */
--shadow-float: 0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05);

/* Level 4: Important modals */
--shadow-float-intense: 0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04);
```

### Usage Guidelines

1. **Cards**: Always use `shadow-card` with hover state `shadow-card-hover`
2. **Modals**: Use `shadow-float-intense` for main modals
3. **Floating Panels**: Use `shadow-float` for toolbars, dropdowns
4. **Buttons**: Use `shadow-sm` → `shadow-md` on hover (via `.btn-primary`)
5. **No Inline Shadows**: Never use inline `box-shadow` styles; always use utility classes

### Transition

Shadows transition smoothly with `transition-shadow duration-200 ease-out`.

---

## Dark Mode Rules

The application uses class-based dark mode (`darkMode: 'class'` in Tailwind config).

### Implementation

```tsx
// HTML root element
<html className="dark">
  {/* Dark mode active */}
</html>
```

### Color Inversion Pattern

Every light mode color must have a corresponding dark mode variant:

```tsx
// Backgrounds
bg-white dark:bg-neutral-900
bg-neutral-50 dark:bg-neutral-800
bg-neutral-100 dark:bg-neutral-800

// Text
text-neutral-900 dark:text-neutral-100
text-neutral-600 dark:text-neutral-400
text-neutral-500 dark:text-neutral-500

// Borders
border-neutral-200 dark:border-neutral-700
border-neutral-300 dark:border-neutral-600

// Accents
bg-accent-50 dark:bg-accent-950/20
text-accent-600 dark:text-accent-400
```

### Dark Mode Best Practices

1. **Always Provide Dark Variants**: Every `bg-*`, `text-*`, and `border-*` class should have a `dark:` counterpart
2. **Use Opacity for Depth**: In dark mode, use opacity (e.g., `dark:bg-accent-950/20`) instead of lighter colors for subtle effects
3. **Maintain Contrast**: Ensure WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
4. **Test Both Modes**: Always verify UI in both light and dark modes
5. **Avoid Pure Black**: Use `neutral-900` (#171717) instead of pure black (#000000) for better visual comfort

### Toggle Implementation

```tsx
<button
  onClick={() => document.documentElement.classList.toggle('dark')}
  className="btn-icon"
  aria-label="Toggle dark mode"
>
  {/* Sun/Moon icon */}
</button>
```

---

## Border Radius

Consistent border radius scale for visual harmony.

| Token | Value | Usage |
|-------|-------|-------|
| `rounded-sm` | 6px | Small elements, badges |
| `rounded-md` | 8px | Buttons, inputs, small cards |
| `rounded-lg` | 12px | Cards, panels, medium containers |
| `rounded-xl` | 16px | Large cards, modals, major containers |
| `rounded-2xl` | 24px | Hero sections, featured cards |
| `rounded-full` | 9999px | Avatars, pills, circular elements |

### Usage Guidelines

- **Buttons & Inputs**: `rounded-md` (8px)
- **Cards & Panels**: `rounded-lg` (12px) or `rounded-xl` (16px)
- **Modals**: `rounded-xl` (16px)
- **Avatars/Badges**: `rounded-full`

---

## Transitions & Animations

### Transition Tokens

```css
--transition-fast: 100ms;
--transition-base: 150ms;
--transition-slow: 250ms;
```

### Standard Transitions

Most interactive elements use:
```tsx
transition-all duration-150 ease-out
```

### Specific Properties

- **Transform**: `transition-transform duration-150 ease-out`
- **Shadow**: `transition-shadow duration-200 ease-out`
- **Color/Background**: `transition-colors duration-150 ease-out`
- **Opacity**: `transition-opacity duration-150 ease-out`

### Hover Effects

- **Scale Down**: `active:scale-[0.98]` for buttons
- **Scale Up**: `hover:scale-105` for cards/images
- **Shadow Increase**: `shadow-sm` → `shadow-md`

### Modal Animations

```tsx
animate-in fade-in zoom-in-95 duration-200
```

### Reduced Motion

Respect user preferences:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Add `reduce-motion` class to disable animations selectively.

---

## Accessibility

### Focus Management

All interactive elements must have visible focus states:

```tsx
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2
```

### Keyboard Navigation

- All buttons must be keyboard accessible
- Use `tabIndex={0}` for custom interactive elements
- Support Enter and Space key activation
- Provide `aria-label` for icon-only buttons

### Color Contrast

Follow WCAG 2.2 AA standards:
- **Normal text**: 4.5:1 minimum contrast ratio
- **Large text** (18px+ or 14px+ bold): 3:1 minimum
- **UI components**: 3:1 minimum

### Screen Readers

- Use semantic HTML (`<button>`, `<input>`, `<label>`)
- Provide `aria-label` or `aria-labelledby` for complex components
- Use `role` attributes where semantic HTML isn't possible
- Hide decorative elements with `aria-hidden="true"`

### Touch Targets

Minimum touch target size: **44x44px** (iOS HIG standard)

```tsx
// Good
<button className="p-3">  {/* 48px minimum with typical icon sizes */}
  <svg className="w-5 h-5">...</svg>
</button>

// Bad
<button className="p-1">  {/* Too small */}
  <svg className="w-4 h-4">...</svg>
</button>
```

---

## Quick Reference Checklist

When creating new components, ensure:

- [ ] Uses semantic typography tokens (`text-h1`, `text-body`, etc.)
- [ ] Follows 4px grid spacing system
- [ ] Has proper dark mode variants for all colors
- [ ] Uses standardized button/input classes when applicable
- [ ] Applies appropriate shadow level
- [ ] Includes focus states for interactive elements
- [ ] Maintains WCAG AA contrast ratios
- [ ] Uses consistent border radius values
- [ ] Includes smooth transitions (150ms default)
- [ ] Provides aria-labels for icon-only buttons
- [ ] Respects reduced motion preferences

---

## File Locations

- **Design Tokens**: `src/index.css` (CSS custom properties)
- **Tailwind Config**: `tailwind.config.js` (color palette, fonts)
- **Component Classes**: `src/index.css` (@layer components)
- **Type Definitions**: `src/store/types.ts`

---

*Last Updated: June 2026*  
*Maintained by: Development Team*
