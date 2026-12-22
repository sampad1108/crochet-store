# Supabase Setup & First Owner Account Guide

Follow these simple steps to apply the database schema, security rules, and create your first Owner (Admin) account.

---

## Step 1: Open the Supabase SQL Editor

1. Log in to [Supabase](https://supabase.com/dashboard) and open your Mumbai-region project.
2. In the left sidebar, click **SQL Editor**.
3. Click **New query**.

---

## Step 2: Run the SQL Migrations in Order

Run each file below one at a time by copying its entire contents, pasting into the SQL Editor, and clicking **Run**:

1. `supabase/migrations/0001_initial_schema.sql` — Creates all tables (`profiles`, `store_settings`, `products`, `categories`, `enquiries`, `analytics_events`, etc.).
2. `supabase/migrations/0002_grants_and_rls.sql` — Applies least-privilege permissions and Row Level Security policies.
3. `supabase/migrations/0003_storage_buckets.sql` — Creates `public-media` (images/videos) and `private-media` storage buckets.
4. `supabase/seed.prod.sql` — Inserts the initial store settings and homepage section defaults (with **zero** demo products).

*(Optional — Staging/Testing Only)*: If you want sample products for testing, you can also run `supabase/seed.demo.sql`. Do **not** run `seed.demo.sql` on your live production store.

---

## Step 3: Create Your First Owner (Admin) Account

1. In the left sidebar of Supabase, click **Authentication** -> **Users**.
2. Click **Add user** -> **Create new user**.
3. Enter your **Email** and a strong **Password**, check **Auto Confirm User**, and click **Create user**.
4. Return to **SQL Editor** and run this command (replace `owner@yourdomain.com` with the exact email you just created):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'owner@yourdomain.com';
```

5. Verify it worked by running:

```sql
SELECT id, email, role FROM public.profiles;
```

You should see `role` set to `admin`.

---

## Step 4: Add Server-Side Service Role Key to `.env.local`

Your `.env.local` already has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
For Phase 3 server-side enquiry saving and admin operations, also copy your **Service Role / Secret Key** from **Project Settings -> API** in Supabase and add it to `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=your-secret-key-here
```

> **Never** prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`, and never commit `.env.local` to Git (it is already excluded in `.gitignore`).

---

## Step 5: Test Owner Sign-In

1. Start the dev server: `npm run dev`
2. Open `http://localhost:3000/admin/login` in your browser.
3. Sign in with your owner email and password—you will be redirected to the protected `/admin` dashboard!
