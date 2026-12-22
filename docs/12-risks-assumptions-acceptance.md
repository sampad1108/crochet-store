# 12. Known Risks, Assumptions & Acceptance Criteria (Revised)

## 12.1 Known Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Customer opens WhatsApp/Instagram but doesn't hit Send** | Owner never receives the message | UI explicitly warns customer to send the pre-filled/copied message; enquiry is marked `enquiry_initiated` (never `confirmed`) until owner updates it. |
| **Instagram DM links don't support pre-filled text** | Customer loses item details | One-click **Copy Complete Enquiry** button runs before/alongside opening Instagram DM (`ig.me/m/<username>`), with profile fallback. |
| **Client-side price manipulation before enquiry** | Incorrect price in saved DB snapshot | Server route `POST /api/enquiries` recalculates all prices from PostgreSQL before saving. |
| **Bot/spam enquiry flooding** | Noisy `/admin/enquiries` queue | IP-hash rate limiting + short-window duplicate submission guard. |

## 12.2 Acceptance Criteria
- [ ] Zero payment gateway, Razorpay, or automated checkout UI remains on the storefront.
- [ ] Single-product and shopping-bag ordering generate structured enquiries with reference ID, product details, URLs, variants, customizations, quantities, prices, estimated total, gift message, and notes.
- [ ] WhatsApp (`wa.me`) and Instagram (`ig.me/m/` + profile fallback) ordering both include a copy-message fallback and honest customer instructions.
- [ ] Owner dashboard (Phase 3) is genuinely connected to Supabase: publishing/unpublishing products or changing WhatsApp/Instagram settings updates the live storefront immediately.
- [ ] Analytics display genuine tracked counts only (no fabricated revenue/sales).
