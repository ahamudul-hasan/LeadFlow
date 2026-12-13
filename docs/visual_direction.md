# Visual Direction & Design System (Phase 1 — Step 7)

**Project:** AI LeadFlow CRM  
**Principles:** **[F]** Fairness (first-class Bangla/Banglish rendering), **[SI]** Societal Impact (accessible keyboard/focus & icon+text status labels), **[T]** Transparency (clear separation of AI metrics/actions)

---

## 1. Layout Architecture (CSS Grid + Flexbox)
- **Three-Region CSS Grid Shell:**
  - `<aside>` Left collapsible sidebar (`248px` expanded on `lg+`, `72px` icon rail at `md`–`<lg` and when collapsed at `lg+`, persisted in `localStorage`).
  - `<header>` Sticky top bar (`64px`) aligned with Flexbox containing the mobile hamburger toggle, global search input, and keyboard-accessible user-avatar menu.
  - `<main>` Scrollable content region with responsive stat-card CSS Grid (**4 columns on desktop `lg+`**, **2 columns on tablet `md`**, **1 column on mobile**).
- **Mobile Overlay Drawer (`< md`):** Slides in with backdrop, **focus trap** (`Tab` / `Shift+Tab`), `Escape` to close, and focus restoration to the hamburger trigger.
- **Zero Layout Shift:** `StatCard` and `StatCardSkeleton` share identical dimensions (`h-36`) so loading never shifts layout.
- **Overflow & Keyboard Safety:** Tested cleanly from `320px` to `1920px` with zero horizontal scroll and `focus-visible` rings on all interactive elements.

---

## 2. Typography & Bangla Rendering (**[F] [SI]**)
- **Font Stack:** `"Inter", "Noto Sans Bengali", "Hind Siliguri", system-ui, sans-serif` (loaded via Google Fonts in `frontend/index.html`).
- **Bangla & Mixed-Text Rules:** `14px–15px` base text with generous `line-height: 1.75` and `overflow-wrap: anywhere` (`.bangla-prose`) for Bangla matras and mixed Bangla–English wrapping.

---

## 3. Colour Tokens, Badges & Page States
- **Theme:** Light high-contrast slate canvas (`#f8fafc`), white surface cards (`#ffffff`), subtle borders (`#e2e8f0`), indigo primary accent (`#4f46e5`).
- **Never Colour Alone:** Every status, trend, and priority pill pairs colour with an icon and clear text label.
- **Required Page States:** Every Step 10 page implements `Loading` (fixed-size skeleton), `Empty`, `Success`, and `Error` states.
