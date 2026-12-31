---
name: Baby Tracker
description: A calm, information-dense family care ledger with restrained clinical precision.
colors:
  accent-dark: "#00e5a0"
  accent-light: "#047857"
  base-dark: "#0a0f1a"
  surface-dark: "#111827"
  border-dark: "#1e293b"
  text-primary-dark: "#f1f5f9"
  text-secondary-dark: "#94a3b8"
  text-muted-dark: "#7b8ba1"
  danger: "#f87171"
  warning: "#fbbf24"
  info: "#60a5fa"
  base-light: "#f1f5f9"
  surface-light: "#ffffff"
typography:
  page-title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0"
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0"
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0"
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"
  meta:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  numeric:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"
rounded:
  xs: "6px"
  control: "8px"
  card: "12px"
  dialog: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  xxl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent-dark}"
    textColor: "{colors.base-dark}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary-dark}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
    typography: "{typography.label}"
  input:
    backgroundColor: "{colors.base-dark}"
    textColor: "{colors.text-primary-dark}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
    typography: "{typography.body}"
  card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-primary-dark}"
    rounded: "{rounded.card}"
    padding: "20px"
  navigation-item:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted-dark}"
    rounded: "{rounded.control}"
    size: "48px"
  filter-chip:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted-dark}"
    rounded: "{rounded.xs}"
    padding: "0 8px"
    height: "32px"
    typography: "{typography.label}"
  calendar-day:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary-dark}"
    rounded: "{rounded.control}"
    size: "44px"
    typography: "{typography.label}"
---

# Design System: Baby Tracker

## Overview

**Creative North Star: "The Quiet Care Console"**

Baby Tracker is a compact family care ledger. The interface should make the next useful action and the latest trustworthy state obvious without turning everyday logging into a clinical form or a decorative dashboard. Density is welcome; noise is not.

The system is dark-first with an intentional light counterpart. Surfaces, borders, and one accent carry hierarchy. Motion exists to explain selection and page continuity, not to decorate otherwise static content.

**Key Characteristics:**

- Quiet, scan-friendly information density.
- A single accent that communicates state and action.
- Soft, rounded controls with restrained depth.
- Short, interruptible motion from an already-visible default state.
- Equal treatment of pointer, keyboard, mobile, and reduced-motion paths.

## Colors

The palette combines a cool operational neutral range with one high-signal accent and semantic status colors.

### Primary

- **Care Mint in dark mode:** the primary action and selected-state accent. Keep it sparse enough that it continues to signal interaction.
- **Deep Care Green in light mode:** the same role, adjusted for contrast on light surfaces.

### Neutral

- **Night Base:** the dark application background.
- **Raised Night Surface:** cards, navigation surfaces, and contained tools.
- **Cool Border:** low-contrast separation without heavy outlines.
- **Primary Text:** body copy and active values.
- **Secondary Text:** supporting labels and controls.
- **Muted Text:** metadata and inactive navigation.

### Named Rules

**The One Accent Rule.** Accent color marks action, selection, or status. It is not a background wash for unrelated page sections.

**The Theme Parity Rule.** Every accent treatment must remain legible in both dark and light themes; changing a theme must not change the meaning or hierarchy of a component.

**The System-First Theme Rule.** The color mode follows the operating system by default. The theme toggle cycles auto → light → dark, names the current mode in its accessible label, and uses the shared Lucide `sun-moon`, `sun`, and `moon` icons so the automatic mode matches the rest of the icon system.

## Typography

**Display Font:** system UI sans-serif
**Body Font:** system UI sans-serif
**Numeric Font:** JetBrains Mono with system monospace fallbacks

**Character:** Neutral, compact, and legible. Typography carries hierarchy through size and weight rather than decorative faces or negative tracking.

### Hierarchy

- **Page Title** (600, 20px, 1.25): page identity and primary headings.
- **Title** (600, 16px, 1.25): panel and dialog headings.
- **Body** (400, 14px, 1.5): primary reading and form text.
- **Label** (500, 12px, 1.4): controls, compact card headings, and metadata labels.
- **Meta** (400, 11px, 1.4): timestamps, legends, and secondary context.
- **Numeric** (monospace, tabular numerals): dates, durations, quantities, and IDs.

### Named Rules

**The Readable Utility Rule.** Do not shrink essential labels below 11px. Use whitespace and grouping before lowering type contrast.

## Layout

Desktop uses a fixed 80px icon rail, a centered content column capped near 896px, and 16px horizontal page padding. Mobile removes the side rail in favor of the floating navigation and relies on safe-area padding around the viewport.

The responsive switch occurs at 768px. Calendar cells compact again at 1024px. Spacing follows a 4, 8, 12, 16, 20, 24px rhythm; repeated controls favor 32px, 40px, and 44px heights.

Content groups should be dense but not crowded: 20px card padding, 12–20px between sections, and 8px or less inside grouped controls.

## Elevation & Depth

The default system is tonal and border-led. Cards sit on the base color through surface contrast and a one-pixel border. Shadows are reserved for floating navigation, modal surfaces, and moving selection indicators.

### Shadow Vocabulary

- **Floating surface:** wide, low-opacity black shadow for menus, dialogs, and the floating navigation.
- **Slider lift:** a short 3px vertical offset with a 12px blur, used only beneath moving selected-state indicators.

### Named Rules

**The Flat-at-Rest Rule.** Ordinary cards do not gain decorative shadow at rest. If a surface can be separated with tone and border, do that first.

## Shapes

Controls use gently curved 8px corners; compact chips and calendar cells reduce keyed radii to 6px where space is tight. Cards use 12px corners and dialogs use 16px. Circular dots are reserved for status, legends, and compact progress indicators.

Do not mix square controls with pill-shaped controls in the same group. A control group uses one radius language.

## Components

### Buttons

- **Shape:** compact rounded rectangle with an 8px radius.
- **Primary:** accent fill with foreground text selected for contrast.
- **Secondary:** transparent surface with a border and secondary text; hover adds the neutral surface overlay.
- **Interaction:** routine color and shadow transitions use 180ms; press feedback uses a 120ms scale to 0.97.

### Chips and Filters

- **Default:** transparent background with muted text.
- **Selected:** a single moving soft-accent indicator supplies the fill while the label changes to accent color.
- **Hover:** text gains contrast; hover does not create a second persistent selected background.

### Cards / Containers

- **Corner Style:** 12px radius.
- **Surface:** raised surface color with a one-pixel cool border.
- **Padding:** 20px by default, reduced selectively for dense operational panels.
- **Depth:** border-led at rest; shadow is not a default card treatment.

### Inputs / Fields

- **Style:** full-width 40px control with an 8px radius and bordered input surface.
- **Focus:** accent-tinted border plus a restrained 3px focus ring.
- **Disabled:** reduced opacity with a not-allowed cursor.
- **Readonly:** visually distinct from disabled while preserving readable contrast.

### Navigation

- **Desktop:** two floating glass modules aligned to the same 64px column at `left: 16px`: a vertically centered page-switch module (four Lucide icons, expanding to reveal labels on hover or focus) and a bottom utility module stacking theme, avatar, and logout controls. The rail footprint occupies an 80px left gutter and the page reserves the same 80px on the right so content gaps stay symmetric.
- **Desktop selection:** a single theme-colored, liquid spring indicator follows the active route; the active icon and label use the accent color. The blob uses frontend-kit spring parameters (`520/34` leading edge, `240/24` trailing edge) and snaps immediately under reduced motion.
- **Desktop icon motion:** small icons use the shared `nx` / `ny` / `spin` hover and focus-visible micro-motion classes from frontend-kit; motion is disabled when the user prefers reduced motion.
- **Mobile:** the floating trigger uses the same glass surface, border, inset highlight, shadow, and accent treatment as desktop rail modules. It opens one grouped glass panel instead of separate pills: theme/account actions remain above the page links in the original top-to-bottom order (logout, theme, admin, growth, trends, dashboard), while the DOM and keyboard order still start from dashboard. The panel keeps the original 92px menu width rather than stretching to a desktop-style rail, uses a monotonic short slide/fade without scale or overshoot, is constrained by the dynamic viewport, and scrolls when landscape height is limited.
- **Focus:** every navigation item retains the global high-contrast focus-visible ring.

### Sliding Selection Indicators

This is the canonical interaction for growth tabs, schedule filters, calendar dates, trend time granularity, and the multi-baby switcher. The desktop side rail is the documented frontend-kit exception: it uses a two-spring liquid blob and theme-colored glow instead of the shared CSS transition.

- **Timing source:** every selected-state indicator uses `var(--slider-duration)` and `var(--slider-ease)`, currently `220ms cubic-bezier(0.22, 1, 0.36, 1)`. Do not introduce component-specific durations or easing curves.
- **Shadow source:** every selected-state indicator uses `var(--slider-shadow)` so lift and blur stay consistent.
- **Geometry:** set JS-positioned indicator `transform`, `width`, and `height` from the active element's bounding rectangle. Animate only `transform`; do not animate `left`, `top`, margin, or box size during ordinary selection changes. Equal-width CSS-grid indicators use the same transform-only movement.
- **State sync:** update the active class and indicator in the same event frame so color and position never disagree.
- **Initial placement:** position without animation on first render, after fonts become ready, and after viewport resize. CSS-variable indicators suppress transition until their initial index is applied.
- **Visibility:** indicator opacity, when used, shares the same slider duration and easing.
- **Fill hierarchy:** primary growth tabs, trend time granularity, and the multi-baby switcher use solid accent; schedule filters and calendar dates use 15% soft accent.
- **Layer order:** indicator sits below the interactive content, uses `pointer-events: none`, and carries `aria-hidden="true"`.
- **Empty state:** when a calendar month has no selected date, hide the calendar indicator rather than leaving a stale tile.
- **Keyboard:** arrow, Enter, Space, and regular focus-visible behavior remain unchanged.
- **Reduced motion:** disable indicator transitions entirely; keep the final selected state visible and immediate.

**Scope:** equal-width selection groups use transform-only movement. The multi-baby switcher may transition width and height when its option geometry changes, but it must use the same slider duration and easing and respect reduced motion.

### Named Rules

**The One Moving Selection Rule.** Each control group has exactly one selection indicator. Do not animate a collection of separately lit item backgrounds.

**The Motion Tells the Truth Rule.** If state changes, position and color update together. Never animate a highlight toward an item that is not yet selected or leave an old highlight behind.

**The No Decorative Trail Rule.** Sliding indicators have no blur trail, bounce, elastic overshoot, rotation, or staggered echoes. The desktop rail's two-spring liquid blob is the sole documented exception: it may stretch and settle with spring physics but never leaves a decorative trail.

## Do's and Don'ts

### Do:

- **Do** use the shared slider duration, easing, shadow, and soft-fill tokens for every selected-state indicator other than the documented desktop rail spring blob.
- **Do** initialize indicators instantly and move them smoothly only after a real user or route change.
- **Do** preserve the existing component's fill hierarchy and text contrast while sharing the same motion grammar.
- **Do** provide a `prefers-reduced-motion: reduce` path that removes spatial movement.
- **Do** keep active controls transparent when a separate indicator supplies the selected background.

### Don't:

- **Don't** animate layout-driving properties such as `left`, `top`, width, height, padding, or margins for routine slider movement.
- **Don't** use different durations or easing curves for the sidebar, filters, tabs, and calendar.
- **Don't** place the indicator above the control or allow it to intercept clicks.
- **Don't** animate the indicator on initial page load or resize.
- **Don't** add hover backgrounds to an active item that already has a moving indicator.
