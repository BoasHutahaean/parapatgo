# ParapatGo

ParapatGo uses Supabase for authentication, catalog data, booking requests, and saved itineraries. The current page layouts and customer/admin workflows remain in the React application.

## Local development

1. Make sure the repository-root `.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Do not share or commit secret keys.
2. Install dependencies with `npm install`.
3. Run `npm run dev` and open the Vite URL shown in the terminal.

There is no PHP API process or Vite API proxy in the Supabase setup.

## Supabase setup

The existing Supabase project should retain its `profiles` table and the catalog tables `hotels`, `destinations`, `culinaries`, `boats`, and `tour_packages`.

Run `supabase/workflows.sql` once in the Supabase SQL Editor to add booking requests, saved itineraries, row-level security policies, and the `catalog-images` storage bucket. The script does not seed or delete catalog records.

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
