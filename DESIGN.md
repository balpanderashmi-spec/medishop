# MediShop — Design Brief

**Purpose**: Professional healthcare platform serving patients (medication discovery, prescription scanning, ordering) and pharmacists (verification, inventory management). Dual-path authentication routes users to tailored experiences.

**Tone**: Clinical precision meets modern warmth — refined minimalism with purpose-driven depth. Trustworthy, accessible, efficient, fast.

**Differentiation**: Prescription scanner as hero feature (camera-first interface with subtle pulse feedback). Integrated patient + admin views. Trust-focused visual hierarchy with clear action zones. Optimized for speed and clarity.

## Palette (OKLCH Light | Dark)

| Role | Light | Dark | Purpose |
|------|-------|------|---------|
| Primary | `0.56 0.124 256°` | `0.72 0.14 256°` | Medical blue — confidence, trustworthiness |
| Secondary | `0.6 0.094 138°` | `0.65 0.108 138°` | Healthcare green — healing, balance |
| Destructive | `0.56 0.23 26°` | `0.65 0.21 24°` | Clear warning red for critical actions |
| Success | `0.58 0.14 142°` | `0.70 0.15 142°` | Semantic green — approved, verified |
| Neutral (bg) | `0.98 0 0°` | `0.125 0 0°` | Clean, professional backdrop |
| Text | `0.12 0 0°` | `0.94 0 0°` | Maximum contrast, accessible |

## Typography

- **Display**: Figtree (geometric, modern precision, UI hierarchy)
- **Body**: DM Sans (professional, 18px line-height, high legibility)
- **Mono**: Geist Mono (diagnostic data, prescription details, codes)

## Shadow Hierarchy

| Layer | Shadow | Use |
|-------|--------|-----|
| Subtle | `0 2px 6px -1px rgba(0,0,0,0.04)` | Cards, light elevation |
| Elevated | `0 10px 24px -6px rgba(0, 0, 0, 0.08)` | Modal, featured sections, hover states |
| Premium | `0 12px 32px -8px rgba(0, 0, 0, 0.12)` | Hero, admin sections, depth emphasis |
| None | — | Flat sections, dividers |

## Structural Zones

- **Header**: `bg-card` with `border-b`, primary-accent CTA
- **Patient Catalog**: `bg-background` with card grid (`shadow-subtle`, hover to `shadow-elevated`)
- **Scanner Hero**: `bg-secondary/5` container, large primary button, circular camera preview with `animate-pulse-primary`
- **Admin Sidebar**: `bg-sidebar`, dark or system-match, primary accent on active item
- **Prescription Queue**: `bg-background`, status-coded cards (pending, approved, ready) with semantic badges
- **Footer**: `bg-muted/40`, minimal, low contrast

## Spacing & Rhythm

- **Gap scale**: 8px, 12px, 16px, 24px, 32px (multiples of 4)
- **Card padding**: 16px / 24px
- **Type scale**: 12px (caption), 14px (body), 16px (subtitle), 18px (heading), 24px (display)

## Component Patterns

- **Buttons**: Filled (primary CTA), Outline (secondary), Ghost (tertiary). Rounded `0.5rem`. Transitions on `hover:shadow-elevated`.
- **Input**: Rounded `0.5rem`, `ring-focus` on interaction, no fill distraction
- **Badge**: Semantic colors (green=success, red=error, blue=info), small caps
- **Product Card**: Image, title, price, dosage, "Add to Cart" CTA. `card-hover` class for elevation feedback.
- **Rx Card**: Status badge, patient name, date, pharmacist action buttons. Status-color left border.

## Motion

- **Default transition**: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`
- **Fast transition**: `all 0.15s cubic-bezier(0.4, 0, 0.2, 1)` (micro-interactions)
- **Button hover**: Slight shadow lift via `transition-smooth`
- **Scanner pulse**: `animate-pulse-primary` on camera preview (2s cycle)
- **Accordion**: Slide `0.2s ease-out`

## Accessibility

- WCAG AA contrast: all foreground-on-background pairings verified
- Focus indicators: `ring-focus` (2px ring-primary with offset)
- Touch targets: minimum 44px height
- Scanner accessibility: manual upload fallback
- Color-blind safe: semantic badges + text labels

## Constraints

- No gradients as backgrounds (elevation via shadows only)
- No animation distraction during critical tasks (prescription review)
- Mobile-first responsive (sm: 640px, md: 768px, lg: 1024px)
- Dark mode supports low-light pharmacy environments
- Performance: `transition-fast` (150ms) for micro-interactions, `transition-smooth` (300ms) for major layout

## Signature Detail

**Prescription Scanner Visual**: Circular camera preview with subtle blue `animate-pulse-primary` on active scan, green checkmark on successful OCR, red boundary on validation error — visual feedback without motion noise. Fast scanning = trust.

