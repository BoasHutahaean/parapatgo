# ParapatGo

ParapatGo uses Supabase for authentication, catalog data, booking requests, and saved itineraries. The current page layouts and customer/admin workflows remain in the React application.

## Local development

1. Make sure the repository-root `.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Do not share or commit secret keys.
2. Install dependencies with `npm install`.
3. Run `npm run dev` and open the Vite URL shown in the terminal.

There is no PHP API process or Vite API proxy in the Supabase setup.

## Supabase setup

The existing Supabase project should retain its `profiles` table and the catalog tables `hotels`, `destinations`, `culinaries`, `boats`, and `tour_packages`.

Run `supabase/workflows.sql` in the Supabase SQL Editor to add booking requests, saved itineraries, row-level security policies, and the `catalog-images` storage bucket. It also adds the package itinerary and exclusions fields, and inserts the five local tour packages only when a matching title is missing; it does not overwrite or delete existing catalog records. The package images continue to use the matching local assets in the app.

The app recognizes `admin@parapatgo.id` as the original admin account. To grant admin access to another existing Supabase Auth user, update that user's profile role in the SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users
  WHERE lower(email) = lower('your-admin-email@example.com')
);
```

Public registration creates customer accounts. Supabase email-confirmation and rate limits are controlled by the Supabase project; configure a custom SMTP provider there if signup email limits are reached.

The previous local MySQL database was not deleted, but the application no longer connects to it. Its admin account is not part of Supabase Auth.

## GitHub Pages deployment

The `main` branch deploys automatically to GitHub Pages through `.github/workflows/deploy.yml`.

1. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**.
2. Under **Settings > Secrets and variables > Actions**, add the repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project used by the app.
3. In Supabase **Authentication > URL Configuration**, set the site URL to `https://boashutahaean.github.io/parapatgo/` and allow that URL for redirects.
4. Run **Deploy to GitHub Pages** from the repository's **Actions** tab, or push a commit to `main`.

The Supabase anon key is included in the browser bundle by design. Never use the `service_role` key in a Vite variable or GitHub Pages; catalog and account access must remain protected by row-level security.
