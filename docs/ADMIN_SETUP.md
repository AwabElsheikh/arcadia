# Arcadia Admin Panel: Setup Guide

The admin panel lives in `public/admin` (`/admin/` on the live site). It has two modes:

- **Demo mode** (works right now, no setup): fake data kept in your own browser. Sign in with `admin@arcadia.local` / `arcadia123`. Good for showing your lecturer.
- **Real mode**: connects to your own free Supabase database. Follow the steps below (about 15 minutes).

## Part A: Create the database (Supabase, free)

1. Go to https://supabase.com, sign up, and click **New project**, then fill in the form:
   - **Organization:** leave as is.
   - **GitHub:** skip it (optional).
   - **Project name:** `arcadia` (only you see it).
   - **Database password:** click **Generate a password**, then copy and save it somewhere safe. The admin panel does not use it, but you need it if you ever connect with other tools.
   - **Region:** click "Need a specific region?" and choose **Southeast Asia (Singapore)**, the closest to Indonesia.
   - **Enable Data API:** keep it ticked. The admin panel needs it.
   - **Grant API access to new tables automatically** and **automatic RLS** (if you see them): either choice works, because `supabase_schema.sql` sets its own access rules.
   - Click **Create new project** and wait about 2 minutes.
2. Open **SQL Editor → New query**. Open the file `database/supabase_schema.sql`, copy everything, paste it in, and click **Run**. You should see "Success". This creates 11 tables, the security rules, and your starter products and news.
3. Create your login: go to **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**.
4. Make yourself admin: back in **SQL Editor**, run this with your own email:
   ```sql
   update public.users set role = 'admin' where email = 'your-email@example.com';
   ```
5. Stop strangers from creating accounts: **Authentication → Sign In / Providers → Email**, turn **off** "Allow new users to sign up" (the exact wording may differ slightly). Even without this, strangers cannot change data, but this keeps your user list clean.

## Part B: Connect the panel

1. In Supabase go to **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
2. Open `public/admin/js/config.js` and paste them in:
   ```js
   SUPABASE_URL: 'https://xxxxxxxx.supabase.co',
   SUPABASE_ANON_KEY: 'eyJhbGciOi...',
   ```
   The anon key is safe to publish. **Never** paste the `service_role` key anywhere in the website.
3. Save the file, then commit and push it with GitHub Desktop. Cloudflare redeploys the site by itself in about a minute. (Only the `public` folder is published, so the SQL file and this guide stay private to the repo.)
4. Open `https://arcadia-awab.pages.dev/admin/` and sign in with the account from step A3.

## What you can do in the panel

| Area | What it does |
|---|---|
| Dashboard | Live totals: products, low stock, orders, revenue, users, subscribers, unread messages |
| Products, Categories, Brands | Add, edit, delete, publish or move to draft, search, filter, sort, export |
| Articles, News categories, Sources | Manage the news section the same way |
| Orders | See orders, change their status, delete |
| Users | See users, change a role to admin or customer |
| Subscribers, Messages | Newsletter list and contact-form inbox (mark read, delete, export) |
| Database inspector | Raw JSON of any table, activity log of every admin action, session errors, CSV export |

## How the security works (good for your report)

- **Row Level Security (RLS)** in the database decides who can read or write. The admin page only hides buttons. If someone calls the database directly with the public key, they still cannot change anything unless their account has `role = 'admin'`.
- Visitors can read only **active** products and **published** articles. They can send contact messages and subscribe, but cannot read them.
- Customers can read only their own orders and profile.
- Only an admin can change roles, and nobody can edit or erase the activity log.
- The page is protected by sign-in, auto sign-out after 30 minutes idle, a 30-second lock after 5 wrong passwords, a strict Content-Security-Policy, and all database text is shown as plain text (no HTML injection). CSV exports guard against spreadsheet formula injection.
- Turn on two-factor sign-in for your Supabase account itself.

## Important: what is and is not connected

The admin panel edits the **database**. Your public Arcadia pages (`public/index.html`) still show the products and news written inside the file, so changes you make in the panel do **not** appear on the storefront yet. To make the storefront read from the database (read-only, using the same public key), the product and news lists in `index.html` need to be changed to load from Supabase.

## Troubleshooting

| Problem | Fix |
|---|---|
| "The database is not set up yet" | Run `supabase_schema.sql` (step A2), then reload |
| "This account is not an admin" | Run the `update public.users ... role = 'admin'` line (step A4) with the exact email |
| "Wrong email or password" | Check Authentication → Users; make sure Auto Confirm was ticked |
| Blank dashboard numbers after changes | Click **Refresh** on the dashboard |
| Panel stays in Demo mode | `SUPABASE_URL` or `SUPABASE_ANON_KEY` in `public/admin/js/config.js` is empty |
