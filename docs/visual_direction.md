# Visual Direction & Design System (Phase 1 — Step 7)

**Project:** AI LeadFlow CRM  
**Style:** Enterprise dark-mode SaaS dashboard using `#1a1a1a` background, `#222222` surface cards, `#2a2a2a`/`#333333` borders (zero drop shadows), and `#e8822a` amber accents.

---

## 1. Colour Palette & Typography
- **Background:** `#1a1a1a` · **Surface/Cards:** `#222222` · **Elevated/Inputs:** `#2a2a2a` (border `#3a3a3a`)
- **Primary Accent:** `#e8822a` (Amber) · **Success:** `#4ade80` · **Warning:** `#fbbf24` · **Danger:** `#f87171`
- **Fonts:** `"General Sans", "Noto Sans Bengali", system-ui, sans-serif` (`24px` SemiBold white headings, `10px` Bold uppercase tracked labels, `14px` body `#9ca3af`, `.bangla-prose` `1.75` line-height).
- **Depth & Scrollbars:** Border-color hierarchy only (no drop shadows); `12px` card radius (`rounded-xl`), `8px` button radius (`rounded-lg`), `6px` custom scrollbar (`#1a1a1a` track / `#4a4a4a` thumb).

---

## 2. Layout & Special Components
- **Sidebar (`224px` / `w-56`):** Grouped nav sections (`Main Menu`, `Leads & Pipeline`, `Knowledge & AI`), `#e8822a/15` active state, bottom profile card with `Pro Plan` badge; focus-trapped overlay drawer below `lg`.
- **Top Header (`56px` / `h-14`):** Dynamic breadcrumb (`Dashboard › Overview`), `⌘ K` search input (`224px`), notification/monitor icon buttons, and `36px` amber-gradient-ring avatar menu.
- **Dashboard Metrics, Charts & Table:** 4-column sparkline metric cards (5 mini amber bars, zero-shift skeleton), 12-column chart grid (8-col grouped amber bar chart with dashed current-period line + `#2a2a2a` tooltip, 4-col `AIInsightBar` + frequency mini-bars), and full-width enquiries table with `StatusBadge` pills (6px circular dot + 10px uppercase text).
