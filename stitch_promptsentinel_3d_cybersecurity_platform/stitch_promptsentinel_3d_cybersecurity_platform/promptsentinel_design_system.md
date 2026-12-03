---
name: "PromptSentinel Obsidian Cyber"
description: "Dark-luxury 3D cybersecurity SaaS design system combining Apple-grade polish, Linear precision, and controlled Electric Cyan and Neon Violet telemetry accents."
---

## Overview

PromptSentinel embodies an authoritative, dark-luxury cybersecurity aesthetic built for AI security engineers, red-teamers, and enterprise CISOs. It merges the calm precision of Linear and Stripe with subtle glassmorphic depth, crisp hairline borders, and controlled Electric Cyan and Neon Violet telemetry highlights.

- **Target Audience:** AI platform engineers, security operations teams, and enterprise decision-makers.
- **Design Style:** Dark Luxury + Precision SaaS + Glassmorphism with interactive 3D WebGL depth.

## Colors

The palette anchors on deep obsidian grounds (`#070A12` and `#0D1220`) to eliminate glare and let semantic threat signals stand out clearly. Electric Cyan (`#00E5FF`) marks active defense, scanning, and primary actions; Neon Violet (`#8B5CF6`) marks neural/AI model layers and architectural depth. Semantic colors (`#10B981`, `#F59E0B`, `#EF4444`) are reserved strictly for security verdicts and telemetry states.

```yaml
colors:
  background: "#070A12"
  surface-secondary: "#0D1220"
  surface-card: "#111827"
  surface-elevated: "#182032"
  primary: "#00E5FF"
  on-primary: "#001F24"
  primary-container: "#00363D"
  on-primary-container: "#9CF0FF"
  secondary: "#8B5CF6"
  on-secondary: "#070A12"
  secondary-container: "#23005C"
  on-secondary-container: "#E9DDFF"
  success: "#10B981"
  on-success: "#002113"
  success-container: "#003824"
  on-success-container: "#6FFBBE"
  warning: "#F59E0B"
  on-warning: "#2A1700"
  warning-container: "#472A00"
  on-warning-container: "#FFDDB8"
  danger: "#EF4444"
  on-danger: "#410004"
  danger-container: "#410004"
  on-danger-container: "#FFDAD7"
  on-surface: "#F8FAFC"
  on-surface-muted: "#94A3B8"
  outline: "#2D3039"
  outline-variant: "#1E293B"
```

## Typography

A three-role typographic hierarchy pairs **Space Grotesk** for geometric, technical display and section headings, **Inter** for crisp, high-legibility UI and body copy, and **Geist Mono** for risk scores, latency metrics, payloads, and log timestamps with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a fixed-max-width (`1360px`) container for the marketing landing page and a fluid full-width shell with a collapsible `248px` (expanded) / `72px` (collapsed) left sidebar for the Security Console. All spacing follows a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through subtle tonal layering (`#070A12` → `#0D1220` → `#111827`), `1px` translucent hairline borders (`#1E293B`), and controlled backdrop-blur glassmorphism (`bg-surface-card/80 backdrop-blur-md`) on floating panels and modals. Interactive primary actions and active security shields carry a restrained cyan or violet outer glow; avoid heavy drop shadows or excessive neon bloom.

## Shapes

Clean, modern SaaS geometry with consistent corner radii: `8px` for buttons and inputs, `12px` for cards and panels, `16px` for major workspace containers, and `9999px` for status pills and severity badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion feels crisp, technical, and responsive. State transitions land within `150ms`, panel entrances decelerate smoothly over `250ms`, and 3D WebGL elements rotate continuously at low angular velocity while respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Direct, technical, and authoritative. Example: `"L2 DeBERTa classifier flagged instruction override (0.94 confidence)."` Avoid hype or filler.
- **Capitalization:** Title Case for navigation items, headings, and primary buttons (`Analyze Prompt`, `Launch Security Console`); Sentence case for explanations and log entries.
- **Terminology:** Use `Prompt`, `Payload`, `Layer (L1–L4)`, `Risk Score`, and `Verdict` (`Blocked`, `Flagged`, `Allowed`) consistently across all views.
- **Simulation Labeling:** Any client-side simulated metric or detection run is explicitly badged `Simulated Mode` so users can distinguish live backend telemetry from interactive demos.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
