# 5. Storefront & Dashboard Design System

## 5.1 Aesthetic Direction: Handmade Editorial Luxury

The storefront must feel like a **tactile, sunlit artisan atelier**—combining editorial magazine pacing, generous breathing room, refined serif headings, and subtle linen/paper warmth.

**What we deliberately avoid:**
- Generic SaaS card grids with heavy drop shadows
- Neon gradients, glassmorphism, or overly pill-rounded (`rounded-full`) containers everywhere
- Cluttered promotional badges or flashing timers

---

## 5.2 Color Palette (CSS Custom Properties)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-ivory` | `#FAF7F2` | Primary storefront canvas (warm sunlit ivory) |
| `--bg-cream` | `#F3ECE1` | Secondary sections, editorial blocks, drawer backgrounds |
| `--bg-linen` | `#EAE1D3` | Subtle borders, skeleton placeholders, image frames |
| `--text-mocha` | `#3B2B23` | Primary headings & high-contrast body text |
| `--text-cocoa` | `#6B584E` | Secondary descriptions, captions, metadata |
| `--accent-blush` | `#D8A7A7` | Dusty blush pink — subtle highlights, active indicators |
| `--accent-blush-deep` | `#B57C7C` | Hover states, editorial callouts |
| `--accent-sage` | `#8FA189` | Sage green — "Ready to Ship" & verified badges |
| `--accent-lavender` | `#B8AEC8` | Muted lavender — bouquet studio accents, seasonal tags |
| `--border-hairline` | `#E4DACB` | 1px crisp editorial dividers |

All text/background pairings are verified for **WCAG AA contrast (≥ 4.5:1)**—using `--text-mocha` (`#3B2B23`) on `--bg-ivory` (`#FAF7F2`) (~11.8:1) and crisp white `#FAF7F2` on `--text-mocha` primary CTAs.

---

## 5.3 Typography

Loaded via `next/font/google` for zero layout shift:
- **Display & Editorial Headings:** `Cormorant Garamond` (weights 400, 500, 600, italic) — poetic, high-fashion editorial character.
- **Body & UI:** `Plus Jakarta Sans` (weights 400, 500, 600) — clean, legible modern sans-serif for product specs, pricing, and dashboard tables.

**Type Scale:**
- Hero H1: `clamp(2.5rem, 5vw, 4.5rem)`, `leading-[1.08]`, `tracking-[-0.02em]`
- Section H2: `clamp(1.75rem, 3vw, 2.75rem)`, `leading-[1.15]`
- Body: `1rem` (`16px`), `leading-[1.65]`
- Micro-labels / Eyebrows: `0.75rem` (`12px`), uppercase, `tracking-[0.16em]`

---

## 5.4 Radius, Elevation & Motion

- **Border Radius:** Restrained architectural corners (`2px`–`6px` for buttons and product frames; `8px` max for dashboard panels). No bubbly `rounded-3xl` cards.
- **Texture:** Subtle CSS radial/noise paper grain (`opacity: 0.025`) on `--bg-ivory` sections only.
- **Motion (`motion/react`):**
  - Gentle `cubic-bezier(0.22, 1, 0.36, 1)` ease-out reveals (`y: 16 -> 0`, `opacity: 0 -> 1`, `duration: 0.55s`) triggered once on scroll.
  - Smooth image scale (`scale(1.03)`) on product hover over `500ms`.
  - Respect `prefers-reduced-motion` globally via `<MotionConfig reducedMotion="user">`.

---

## 5.5 Storefront Layout Patterns

- **Asymmetric Editorial Grid:** Homepage collections & artist story pair `7/12` + `5/12` columns with staggered vertical offsets and generous `py-20` to `py-28` section padding.
- **Product Card:** Clean `4:5` portrait image frame, subtle secondary hover image crossfade, serif product title, price, and single muted availability line—no cluttered overlay buttons.
- **Bouquet Studio:** Split-screen on desktop (sticky live visual composition summary on left, step-by-step accordion/tabs on right) and sticky bottom price bar on mobile.

---

## 5.6 Owner Dashboard Design (`/admin`)

- **Built with `shadcn/ui`** styled in the warm neutral palette (crisp white/ivory cards on `#F6F2EB` canvas, mocha text, sage/blush status pills).
- **Mobile-First Navigation:** Collapsible sidebar on desktop, bottom/drawer navigation on mobile so the owner can process orders or upload progress photos directly from a smartphone.
- **Clear Status Badges:** Distinct semantic colors for `paid` (sage), `in_production` (lavender), `shipped` (mocha), `pending_payment` (amber), `cancelled` (muted rose).
- **Zero Technical Jargon:** Friendly labels ("Add Making Photo", "Pause New Orders", "Send Price Quote") with inline helper text.
