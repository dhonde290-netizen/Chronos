---
name: Modern Noir Forensic
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#20201f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e5e2e1'
  on-surface-variant: '#bac9cc'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#849396'
  outline-variant: '#3b494c'
  surface-tint: '#00daf3'
  primary: '#c3f5ff'
  on-primary: '#00363d'
  primary-container: '#00e5ff'
  on-primary-container: '#00626e'
  inverse-primary: '#006875'
  secondary: '#ffcf8f'
  on-secondary: '#452b00'
  secondary-container: '#feaa00'
  on-secondary-container: '#684300'
  tertiary: '#ffe7e6'
  on-tertiary: '#680014'
  tertiary-container: '#ffc1c0'
  on-tertiary-container: '#b4002b'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#9cf0ff'
  primary-fixed-dim: '#00daf3'
  on-primary-fixed: '#001f24'
  on-primary-fixed-variant: '#004f58'
  secondary-fixed: '#ffddb3'
  secondary-fixed-dim: '#ffb950'
  on-secondary-fixed: '#291800'
  on-secondary-fixed-variant: '#624000'
  tertiary-fixed: '#ffdad9'
  tertiary-fixed-dim: '#ffb3b3'
  on-tertiary-fixed: '#400009'
  on-tertiary-fixed-variant: '#920021'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353535'
  cork-base: '#2B1B17'
  weathered-paper: '#D9C5B2'
  terminal-bg: '#0D0D0D'
  charcoal-shadow: '#121212'
  connection-red: '#B22222'
typography:
  case-title:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  note-serif:
    fontFamily: Vollkorn
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter-canvas: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system establishes a visual narrative of "High-Tech Investigation." It bridges the gap between the visceral, physical world of crime scene evidence and the cold, precise world of digital forensics. The brand personality is **authoritative, analytical, and relentless.**

The aesthetic is a hybrid of **Skeuomorphism and Modern Minimalism**. It utilizes a "Physical Base Layer" (cork, paper, polaroids) to ground the user in the reality of the evidence, while floating "Digital Overlays" (glassmorphism, data visualizations, neon highlights) represent the intelligence layer being applied to that evidence. This creates a high-contrast environment where critical data points feel like they are "glowing" against a gritty, textured background.

The emotional goal is to make the investigator feel like a "Sovereign Operator"—someone with the tools to find truth within chaos.

## Colors
The palette is divided into two functional tiers:

1.  **The Physical Tier (Foundation):** Composed of `cork-base` and `charcoal-shadow`. Surfaces use `weathered-paper` for "analog" notes and card backgrounds, providing a tactile contrast to the dark environment.
2.  **The Digital Tier (Active):** High-vibrancy neons used for data overlays. 
    *   **Primary (Electric Cyan):** Used for active data streams, biometric skeletons, and "Safe" verified states.
    *   **Secondary (Neon Amber):** Used for warnings, metadata tags, and chronological timeline markers.
    *   **Tertiary (Crimson Red):** Reserved for "Alibi Busters," critical violations, and physical connection strings.

All UI components use a `dark` color mode by default to minimize eye strain during long-form investigation and to make digital highlights pop.

## Typography
The system employs a tri-font strategy to differentiate information types:

*   **Primary Sans (Inter):** The interface skeleton. Used for navigation, buttons, and dashboard controls. It provides modern clarity.
*   **Monospace (JetBrains Mono):** The forensic layer. Used for SHA-256 hashes, timestamps, GPS coordinates, and raw terminal output. It signals "Technical Truth."
*   **Gritty Serif (Vollkorn):** The human layer. Used for digital "sticky notes" and field observations. It mimics typewriter output and handwritten notes, providing the "Modern Noir" feel.

Large display titles should use heavy weights with tight letter spacing for an impactful, cinematic look.

## Layout & Spacing
The layout uses a **Hybrid Canvas Model**:

1.  **Investigation Board (Desktop):** A free-form canvas where "Evidence Nodes" (Cards) can be moved and linked. It does not follow a strict grid but uses a 4px snap-to-object logic.
2.  **Dashboard/Timeline (Tablet/Mobile):** A fixed fluid grid (12-column desktop, 4-column mobile). 

Spacing is intentionally generous around "Evidence Nodes" to allow for digital connection lines (red strings) to pass between elements without visual clutter. Margins on mobile are tighter (16px) to maximize the utility of field intake forms.

## Elevation & Depth
Depth is the core of this design system, conveyed through three distinct methods:

*   **Physical Layering:** Evidence cards use subtle ambient shadows (large blur, low opacity) to appear pinned "to the cork." Overlapping cards are encouraged to create a sense of messy investigation.
*   **Glassmorphism:** Digital drawers and AI Copilot panels use `Backdrop Filter: blur(12px)` with a 10% white tint. This suggests a "HUD" (Heads-Up Display) floating over the physical evidence.
*   **Luminous Depth:** Elements with high-priority (Alibis, Violations) use a colored outer glow (Cyan or Red) instead of a black shadow, making them appear "energized" and critical to the user's attention.

## Shapes
The shape language is primarily **sharp and industrial.** 

*   **Buttons and Inputs:** 4px radius (`roundedness: 1`). This maintains a professional, "government-issue" software feel.
*   **Evidence "Polaroids":** Hard 0px edges for the image container, housed within a slightly rounded card frame.
*   **Digital Highlights:** Bounding boxes for Computer Vision (YOLO) detections should use 0px corners with "bracket" styling at the vertices.
*   **Stamps & Tags:** Use angled cuts (clipped corners) for "Merkle-DAG Verification Seals" to evoke physical evidence tags.

## Components

### Evidence Cards
The primary container. It features a `weathered-paper` background, a subtle "pin" icon at the top center, and a `data-mono` footer showing the SHA-256 hash.

### Connection Strings
SVG-based lines that link Evidence Cards. When a link is "Verified," the line is `primary-cyan`. When it is a "Suspected Lead," the line is `connection-red` and rendered with a slight "threaded" texture.

### Digital Terminal Inputs
Fields should have no background, only a bottom border in `neutral-color`. When focused, the border and label glow in `primary-cyan`. The cursor is a flashing block.

### Action Buttons
*   **Primary:** Solid `primary-cyan` with `charcoal-shadow` text. No rounded corners (0px) to maximize the technical aesthetic.
*   **Secondary:** Outlined `secondary-amber` with `JetBrains Mono` text for meta-actions like "Add Note."

### HUD Drawers
The AI Copilot and Case Timeline reside in semi-transparent glassmorphic panels that slide from the right or bottom. They use a fine 1px border in `white` at 10% opacity to define the edge.