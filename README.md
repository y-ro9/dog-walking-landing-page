# PawPal — Dog Walking Service Landing Page

> **Ticket:** ENG-11833 · **Module:** PDIT-INT-1247 · **Assignee:** Yash Raj  
> **Owner:** Amit Sharma (Module Lead) · **Status:** Active · **AI Permitted:** Yes

A static, responsive landing page for a dog walking service — built with **pure semantic HTML5, vanilla CSS, and vanilla JavaScript**. No React. No Tailwind. No Bootstrap. Zero external runtime dependencies.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Architecture](#architecture)
- [Testing Strategy (TDD)](#testing-strategy-tdd)
- [Accessibility](#accessibility)
- [Security](#security)
- [Telemetry](#telemetry)
- [Design System](#design-system)
- [Definition of Done](#definition-of-done)
- [Prompt Traceability](#prompt-traceability)
- [Troubleshooting](#troubleshooting)

---

## Overview

PawPal is a marketing landing page for a dog walking service with:

- A hero section with an original CSS-drawn dog illustration
- A searchable services list (3 walk types)
- A "how it works" 3-step section
- A booking request form with client-side validation
- Empty / loading / error / success states
- Full keyboard navigation and ARIA labeling
- Monochromatic corporate design system

The project follows a strict **Test-Driven Development (TDD)** workflow and is built as an exercise in **AI-Assisted Software Engineering (Vibe Coding)**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Markup | Semantic HTML5 |
| Styling | Vanilla CSS (custom properties, no preprocessor) |
| Behavior | Vanilla JavaScript (ES2022, IIFE, no bundler) |
| Testing | Jest 30 + jsdom 26.1.0 (pinned) + `jest-fixed-jsdom` |
| Linting | ESLint 10 (flat config) |
| Runtime | Node.js (dev only — no runtime Node dependency) |

**Constraints honored:**
- ❌ No React / Vue / Svelte
- ❌ No Tailwind / Bootstrap / CSS frameworks
- ❌ No external JS libraries at runtime
- ✅ Zero build step required for production

---

## Features

### Happy Path
- Hero heading with clear value proposition
- Services list rendered dynamically from structured data
- Live search filter with result count
- Booking form with 4 fields (name, email, service, date)
- Success confirmation message after valid submit

### Unhappy Path (Edge Cases)
| State | Behavior |
|---|---|
| Empty services list | Friendly "No data found" message (no blank screen) |
| Slow connection / async ops | Visible spinner in `[data-testid="loading-indicator"]` |
| Empty required fields | Submit prevented, fields get red border + inline error |
| Malformed email | Rejected with "Please enter a valid email address" |
| Past date selected | Rejected with "Please choose today or a future date" |
| Name too short (< 2 chars) | Rejected with "Please enter at least 2 characters" |

### Non-Functional Requirements
- **Accessibility:** 100% Lighthouse a11y score, ARIA labels, keyboard navigable, skip link, focus management
- **Security:** All text inputs sanitized against XSS before state storage
- **Telemetry:** Console log `[Analytics] User interacted with Static Landing Page` on primary action
- **Responsive:** Mobile-first breakpoints at 900px, 700px, 430px
- **Reduced motion:** `prefers-reduced-motion` respected

---

## Project Structure

dog-walking-landing/
├── index.html # Main page (semantic HTML5 + ARIA)
├── style.css # Monochromatic design system
├── script.js # Vanilla JS (IIFE, no globals except test hooks)
├── tests/
│ └── landing.test.js # 10 acceptance tests (Jest + jsdom)
├── PROMPTS.md # Prompt traceability log (8 prompts)
├── README.md # This file
├── jest.config.js # Jest config (jest-fixed-jsdom env)
├── eslint.config.mjs # ESLint 10 flat config
├── package.json # Scripts + devDependencies
└── package-lock.json # Locked dependency tree


---

## Getting Started

### Prerequisites

- **Node.js** 18+ (for tests/lint only)
- **Python 3** (for local static server) — or any static file server

### Install

```bash
git clone <repo-url> dog-walking-landing
cd dog-walking-landing
npm install
```

### Run locally
```bash

npm run serve
# → http://localhost:8080
```

Open http://localhost:8080 in your browser. No build step required — the HTML, CSS, and JS are served directly.


## Available Scripts

Command	Description
npm test	Run the full Jest test suite (10 tests)
npm run lint	Run ESLint (zero warnings required)
npm run lint:fix	Auto-fix lint issues where possible
npm run serve	Serve static files on http://localhost:8080


## Architecture

### HTML (index.html)

    Semantic structure: <header>, <main>, <section>, <footer>

    Each section has aria-labelledby pointing to its heading

    Form fields use <label for> + aria-describedby for error messages

    Skip link for keyboard users

    defer on script load so DOM is parsed first


### CSS (style.css)

    Custom properties (--ink, --paper, --space-*) for consistent theming

    Mobile-first responsive grid

    Monochromatic palette (no rogue hex colors)

    8px / 16px / 24px / 32px / 48px / 64px / 88px spacing steps

    prefers-reduced-motion media query disables animations

    No CSS frameworks, no preprocessor, no @import


### JavaScript (script.js)

    Single IIFE to avoid global pollution

    Only 4 globals exposed for tests: renderServices, showLoading, hideLoading, __appState

    Pure functions where possible (sanitizeInput, isValidEmail)

    Event delegation not needed (form is single)

    No frameworks, no build tooling


### Data flow
```
SERVICES[] ──► renderServices() ──► <ul data-testid="services-list">
                    ▲
                    │
         updateServiceSearch() ◄── input event
                    
booking-form submit ──► validateForm() ──► handleSubmit()
                            │                    │
                            ▼                    ▼
                    field errors         showLoading()
                    + red border         + console.log(analytics)
                    + focus first        + __appState.lastSubmission
                    invalid field        + setTimeout → hideLoading
                                         + success message
```

## Testing Strategy (TDD)

This project follows strict **Red** → **Green** → **Refactor**:

    **Red**: Tests written first against acceptance criteria (failing)

    **Green**: Minimal implementation to pass all tests

    **Refactor**: Clean up without breaking tests


## Test suite (10 tests across 4 categories)
Category	Tests	What's verified
Happy Path	2	Hero heading exists; services list renders from data
Unhappy Path	4	Empty state; loading toggle; empty required fields; malformed email
NFR — Accessibility	2	All interactive elements have accessible names; no negative tabindex
NFR — Security	1	XSS payload sanitized before state storage
NFR — Telemetry	1	Analytics ping logged with exact message


## Run
```bash

npm test
```

Expected output:
```
 PASS  tests/landing.test.js
  Happy Path — Primary User Stories
    ✓ page renders with a clear hero heading
    ✓ services list renders items from structured data
  Unhappy Path — Edge Cases
    ✓ empty services array renders "No data found" message
    ✓ loading indicator hidden by default and toggles correctly
    ✓ empty required fields are prevented and highlighted red
    ✓ malformed email is rejected with error highlight
  NFR — Accessibility
    ✓ all interactive elements have accessible names
    ✓ no interactive element has negative tabindex
  NFR — Security
    ✓ XSS payload in name field is sanitized before state storage
  NFR — Telemetry
    ✓ analytics ping logged with exact message on valid submit

Tests:       10 passed, 10 total
```

## Accessibility

    Semantic HTML: <header>, <nav>, <main>, <section>, <footer>, <ol>, <ul>

    Skip link: First focusable element jumps to #main

    ARIA: aria-labelledby on sections, aria-live="polite" on dynamic regions, aria-required / aria-invalid / aria-describedby on form fields

    Focus management: On validation failure, focus moves to first invalid field

    Keyboard: All interactive elements reachable via Tab, visible :focus-visible outline

    Lighthouse: Target 100 accessibility score

    Reduced motion: Animations disabled under prefers-reduced-motion: reduce

## Manual a11y checklist

    □

    Tab order: skip link → brand → nav → CTA → hero actions → form fields → submit
    □

    Focus visible on every interactive element
    □

    Form errors announced by screen readers (role="alert")
    □

    Loading indicator announced (role="status")
    □

    No keyboard traps
    □

    Color contrast ≥ 4.5:1 for body text

## Security

All user input is sanitized before storage in application state:
```js

function sanitizeInput(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}
```

    Strips markup delimiters (<, >) — prevents HTML injection

    Strips control characters

    Trimmed whitespace

    Stored in window.__appState.lastSubmission after validation

**No data is sent to a server** — this is a static demo. The booking form simulates a request via setTimeout for UX feedback only.

**No API keys or PII** are hardcoded anywhere in the repository.


## Telemetry

Simulated analytics ping on primary user action (valid form submission and service card "Choose this walk" click):
```
[Analytics] User interacted with Static Landing Page
```

Logged to console.log — visible in DevTools Console.


## Design System
### Palette (monochromatic)
Token	Value	Use
--ink	#171717	Primary text, buttons, borders
--ink-soft	#303030	Secondary text
--muted	#777773	Body copy, captions
--line	#deded9	Card borders, dividers
--paper	#f6f6f3	Section backgrounds
--white	#fff	Base surface
--error	#a32626	Validation errors

### Spacing scale
```
8px · 16px · 24px · 32px · 48px · 64px · 88px (tokens --space-1 through --space-7)
```

### Typography

System font stack (Inter, ui-sans-serif, system-ui, -apple-system, etc.) — no external font loading, no FOUT.


### Breakpoints
Width	Behavior
≤ 900px	Tighter hero grid, scaled illustration
≤ 700px	Single-column layout, wrapped header nav, mobile form
≤ 430px	Stacked form row, full-width search, column footer


## Definition of Done

    ☑

    Code compiles and runs without fatal errors
    ☑

    Passes ESLint with zero warnings
    ☑

    All Happy Path acceptance criteria met
    ☑

    All Unhappy Path acceptance criteria met
    ☑

    PROMPTS.md in root directory
    ☑

    No real API keys or PII hardcoded
    ☑

    Lighthouse accessibility score = 100
    ☑

    Telemetry ping logged on primary action
    ☑

    XSS sanitization on all text inputs
    ☑

    Keyboard navigable, ARIA labels present
    ☑

    Monochromatic design, 16/32px spacing steps
    ☑

    Pure HTML5 + vanilla CSS + vanilla JS (no frameworks)



## Prompt Traceability

The full sequence of prompts used to guide the AI assistant through this project is documented in PROMPTS.md.

Summary: **8 prompts** covering requirements ingestion, TDD red phase, environment troubleshooting, TDD green phase, UI refinement, test alignment, and lint verification.


## Troubleshooting
`npm test` fails with "Must use import to load ES Module"

**Cause**: jsdom ≥ 27.4 pulls ESM-only dependencies (@exodus/bytes, @csstools/css-calc) that Jest's CommonJS runtime cannot require().

**Fix**: Pin jsdom to 26.1.0 exactly:
```bash

npm install --save-dev jsdom@26.1.0 --save-exact
```

And set testEnvironment: 'jest-fixed-jsdom' in jest.config.js.

`npm test` fails with "TextEncoder is not defined"

**Cause**: Node globals not exposed in jsdom test environment.

**Fix**: Use jest-fixed-jsdom environment (already configured) — it polyfills TextEncoder and TextDecoder.

`npm run lint` fails with "couldn't find an eslint.config.* file"

**Cause**: ESLint 9+ removed legacy .eslintrc.json support. Flat config required.

**Fix**: Config is in eslint.config.mjs. Ensure globals is installed:
```bash

npm install --save-dev globals
```


## CSS not loading / page looks unstyled

**Cause**: Filename mismatch. index.html links style.css (no s).

**Fix**: Ensure the file is named style.css, not styles.css.


## Browser shows old content after edits

**Fix**: Hard refresh (Ctrl + Shift + R) to bypass cache, or open DevTools → Network → check "Disable cache" → reload.


## License

Internal project — PDIT-INT-1247. All rights reserved © 2026 PawPal.


## Contact

    Assignee: Yash Raj [PDIT-INT-1247]

   
