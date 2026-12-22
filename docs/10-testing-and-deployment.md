# 10. Testing & Deployment Strategy (Revised)

## 10.1 Testing Pyramid
1. **Unit Tests (`Vitest`):**
   - Structured enquiry formatter (`generateEnquiryRef`, `buildStructuredEnquiryMessage`, `buildWhatsAppUrl`, `buildInstagramDmUrl`).
   - Server-side price, variant, and customization-delta calculations.
   - Enquiry status transition validator (`enquiry_initiated` -> `contact_received` -> `confirmed`, etc.).
2. **Integration Tests (`Vitest`):**
   - `POST /api/enquiries` validation, duplicate-submission guard, and RLS verification.
   - Admin auth guard tests ensuring non-admins cannot access `/admin` or `/api/admin/*`.
3. **End-to-End Tests (`Playwright`):**
   - Browse `/shop`, filter & sort, open product detail, trigger direct WhatsApp & Instagram ordering modal/actions, add to bag, trigger cart enquiry.
   - Admin logs in, publishes a product, updates WhatsApp number in Content Manager, and verifies storefront reflects both changes immediately.

## 10.2 Deployment Pipeline
- **Hosting:** Vercel (`main` -> Production, PRs -> Preview).
- **Database & Storage:** Supabase (separate Staging and Production projects).
- **CI Checks:** `npm run typecheck`, `npm run lint`, `npm run build`.
