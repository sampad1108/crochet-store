# 6. Modular Folder Structure

```text
crochetstore/
├── docs/                               # Architecture, PRD, schema & planning docs
├── public/                             # Static fallbacks (favicon, og-default)
├── supabase/
│   ├── migrations/                     # Versioned SQL migrations + RLS policies
│   ├── seed.prod.sql                   # Minimal required store_settings & policy stubs
│   └── seed.demo.sql                   # Demo products, categories, reels (is_demo = true)
├── src/
│   ├── app/
│   │   ├── (storefront)/               # Public luxury boutique layout & pages
│   │   │   ├── layout.tsx              # Storefront Header, AnnouncementBar, CartDrawer, Footer
│   │   │   ├── page.tsx                # Homepage
│   │   │   ├── shop/page.tsx
│   │   │   ├── collections/[slug]/page.tsx
│   │   │   ├── products/[slug]/page.tsx
│   │   │   ├── bouquet-studio/page.tsx
│   │   │   ├── custom-orders/page.tsx
│   │   │   ├── quotes/[token]/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── orders/confirmation/page.tsx
│   │   │   ├── track-order/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   ├── reels/page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── faqs/page.tsx
│   │   │   └── policies/[slug]/page.tsx
│   │   ├── (auth)/                     # Login, Register, Auth Callback
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── auth/callback/route.ts
│   │   ├── account/page.tsx            # Customer account portal
│   │   ├── admin/                      # Protected Owner Dashboard
│   │   │   ├── layout.tsx              # Server-side admin role guard + AdminShell
│   │   │   ├── page.tsx                # Analytics & overview
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── bouquet-studio/
│   │   │   ├── orders/
│   │   │   ├── custom-requests/
│   │   │   ├── capacity/
│   │   │   ├── coupons/
│   │   │   ├── reviews/
│   │   │   ├── reels/
│   │   │   └── settings/
│   │   ├── api/                        # Route Handlers
│   │   │   ├── health/route.ts
│   │   │   ├── checkout/
│   │   │   ├── webhooks/razorpay/route.ts
│   │   │   ├── custom-requests/route.ts
│   │   │   ├── quotes/[token]/respond/route.ts
│   │   │   ├── orders/track/route.ts
│   │   │   ├── uploads/sign/route.ts
│   │   │   ├── admin/orders/export/route.ts
│   │   │   ├── contact/route.ts
│   │   │   └── reviews/route.ts
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── layout.tsx                  # Root layout (fonts, MotionConfig, Toaster)
│   │   └── globals.css                 # Tailwind v4 + luxury theme tokens
│   ├── components/
│   │   ├── ui/                         # shadcn/ui primitives
│   │   ├── storefront/                 # Header, Footer, ProductCard, Hero, ReelShowcase
│   │   ├── product/                    # MediaGallery, VariantSelector, CustomizationForm, Reviews
│   │   ├── bouquet-studio/             # BouquetComposer, StemPicker, LivePreview
│   │   ├── cart/                       # CartDrawer, CartProvider, CartLineItem
│   │   ├── checkout/                   # CheckoutForm, RazorpayButton
│   │   └── admin/                      # AdminSidebar, MediaUploader, OrderTimeline, AnalyticsCharts
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts               # Browser client (anon key)
│   │   │   ├── server.ts               # RSC / Server Action client (cookies)
│   │   │   └── admin.ts                # Service-role client (server-only, never imported in client)
│   │   ├── pricing/
│   │   │   ├── calculate-cart.ts       # Authoritative server-side cart & coupon calculator
│   │   │   └── calculate-bouquet.ts    # Authoritative bouquet studio price calculator
│   │   ├── state-machines/
│   │   │   ├── order-transitions.ts    # Allowed order & payment transitions
│   │   │   └── quote-transitions.ts    # Allowed custom quote transitions
│   │   ├── payments/
│   │   │   └── razorpay.ts             # Razorpay SDK init & HMAC signature verification
│   │   ├── email/
│   │   │   ├── resend.ts               # Resend client
│   │   │   └── templates/              # OrderConfirmation, OwnerAlert, QuoteSent, StatusUpdate
│   │   ├── validators/                 # Zod schemas for all inputs
│   │   ├── store-settings.ts           # Cached getStoreSettings() helper
│   │   ├── auth.ts                     # requireUser(), requireAdmin() helpers
│   │   ├── rate-limit.ts               # Upstash/in-memory rate limiter for public APIs
│   │   └── utils.ts                    # Currency formatting (paise -> INR), slugify, cn()
│   └── types/
│       ├── database.ts                 # Generated Supabase TypeScript types
│       └── domain.ts                   # App-level domain interfaces
├── tests/
│   ├── unit/                           # Pricing, state machines, validators
│   ├── integration/                    # Checkout & webhook handler tests
│   └── e2e/                            # Playwright storefront & admin flows
├── middleware.ts                       # Session refresh + /admin & /account protection
├── next.config.ts
├── tsconfig.json
└── package.json
```
