# PROMPTS.md — Prompt Traceability Log

Ticket: ENG-11833 — Static Landing Page for Dog Walking Service
AI Assistant: Antigravity (Claude)
Workflow: Strict TDD (Red → Green → Refactor)

---

## Prompt 1 — Requirements ingestion

**Prompt:**
> Read ticket ENG-11833 line by line. Summarize Happy Path, Unhappy Path,
> NFRs (a11y, telemetry, security), tech constraints (pure semantic HTML5 +
> vanilla CSS, no React/Tailwind/Bootstrap), and deliverables (PROMPTS.md).
> Confirm understanding before writing any code.

**Outcome:** Requirements mapped as a table. No code written yet.

---

## Prompt 2 — TDD Red Phase (tests first)

**Prompt:**
> Act as PM for Antigravity. Write the test suite FIRST using Jest + jsdom.
> Cover:
> - Happy Path: hero heading renders, services list renders from structured data
> - Unhappy Path: empty services → "No data found"; loading indicator hidden
>   by default and toggles; empty required fields prevented + red highlight;
>   malformed email rejected
> - NFR a11y: every interactive element has accessible name; no negative tabindex
> - NFR security: XSS payload in name field sanitized before state storage
> - NFR telemetry: console.log exactly
>   "[Analytics] User interacted with Static Landing Page" on valid submit
> Do NOT write implementation yet. Create placeholders so tests fail on
> assertions, not file-not-found.

**Outcome:** `tests/landing.test.js` (10 tests), `jest.config.js`, placeholder
`index.html` + `script.js`. Red phase confirmed (9 fail, 1 pass).

---

## Prompt 3 — Environment troubleshooting (iterative loop)

**Prompt:**
> `npm test` fails: "Must use import to load ES Module:
> @exodus/bytes/encoding-lite.js". That approach caused an error. Let's revert
> and try a different method.

**Outcome:** Tried `jest-fixed-jsdom` → still failed. Tried `jsdom@27.3.0` →
failed on `@csstools/css-calc`. Tried `jsdom@26.1.0 --save-exact` → failed on
`TextEncoder`. Final working combination:
- `jsdom@26.1.0` (pinned exact, CJS-compatible dependency chain)
- `testEnvironment: 'jest-fixed-jsdom'` (provides Node `TextEncoder`/`TextDecoder` globals)
Result: tests execute properly (red phase confirmed).

---

## Prompt 4 — TDD Green Phase (implementation v1)

**Prompt:**
> Red phase confirmed. Now write the implementation to make all 10 tests pass:
> index.html (semantic HTML5, ARIA labels, form fields with ids matching tests),
> styles.css (monochromatic, 16px/32px spacing, responsive),
> script.js (renderServices with empty-state, showLoading/hideLoading,
> validateForm with red highlight, sanitizeInput against XSS, analytics on
> valid submit). Expose renderServices, showLoading, hideLoading, __appState.

**Outcome:** First green attempt → 4 pass / 6 fail. Traced to:
(a) `init()` waiting on `DOMContentLoaded` which JSDOM didn't fire,
(b) a11y test's accessible-name check returns a `<label>` element, not boolean,
(c) `console.log` inside `setTimeout` wasn't synchronous.

---

## Prompt 5 — Fix the 6 failing tests

**Prompt:**
> Failures: services not rendered, submit not prevented, XSS state null,
> telemetry 0 calls, a11y check. Root causes: init gated on DOMContentLoaded,
> telemetry inside setTimeout, form inputs lack aria-label. Fix: call init()
> synchronously (script is at end of <body>), move analytics console.log
> outside setTimeout, add aria-label. Re-run tests.

**Outcome:** 10/10 pass. TDD green phase complete.

---

## Prompt 6 — UI Refinement (design iteration)

**Prompt:**
> Refine the UI into a polished monochromatic corporate landing page while
> keeping all test contracts intact. Add: hero illustration (CSS dog + orbit
> rings + notes), services search box with live count, how-it-works 3-step
> section, richer booking form card with loading/success states, footer.
> Keep: semantic HTML5, ARIA labels, keyboard navigation, monochromatic
> palette, 16/32px spacing, no external libraries.

**Outcome:** New `index.html`, `style.css`, `script.js`. Tests broke on two
assertions:
- A11y: `(el.id && querySelector(...))` returns label element, `toBe(true)` fails
- XSS: new sanitizer strips `<>` (safer) but preserves "alert" text inside
  stripped payload → `not.toContain('alert')` fails

---

## Prompt 7 — Align tests with safer implementation

**Prompt:**
> Keep UI as-is. Update the two brittle assertions:
> - a11y: wrap `hasLabel` in `Boolean(...)` so it returns true/false
> - XSS: assert `not.toMatch(/<[^>]*>/)` and `not.toMatch(/[<>]/)` instead of
>   `not.toContain('alert')`, since the new sanitizer correctly strips markup
>   delimiters while preserving plain text content.
> Do not change HTML/CSS.

**Outcome:** 10/10 tests pass.

---

## Prompt 8 — Lint + final DoD verification

**Prompt:**
> ESLint v10 requires flat config (`eslint.config.mjs`) — `.eslintrc.json` is
> ignored. Install `globals`, create flat config with separate blocks for
> source (browser+node) and test (jest) files. Run lint, verify zero warnings.
> Confirm DoD checklist.

**Outcome:** `npm run lint` → 0 errors, 0 warnings. All DoD items verified:
tests green, PROMPTS.md in root, no hardcoded keys/PII, a11y verified.

---

## Lessons learned

1. **jsdom 27.x breaks Jest CJS runtime** — ESM-only deps (`@exodus/bytes`,
   `@csstools/css-calc`). Pin `jsdom@26.1.0 --save-exact` + `jest-fixed-jsdom`
   env for Node global polyfills.
2. **ESLint 10 removed legacy config** — must use flat config (`eslint.config.mjs`),
   `globals` installed separately.
3. **TDD caught real issues** — DOMContentLoaded timing bug, a11y label-element
   quirk, and async telemetry were all surfaced by tests before manual review.
4. **Test assertions should check intent, not implementation details** —
   `not.toContain('alert')` was brittle; `not.toMatch(/<[^>]*>/)` correctly
   captures "no executable markup survives sanitization".
5. **`index.html` links `style.css`** (no `s`) — keep filename consistent across
   HTML/CSS deliverables.
