# Eleganza Online Store
A responsive Next.js + Supabase storefront for handbags, shoulder bags, backpacks and travel bags.

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase Project URL and Publishable Key.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. Run `npm run dev`.

## Supabase and admin setup
- Enable Email/Password in Supabase Authentication.
- Create your owner account in Authentication > Users.
- In SQL Editor, insert/update your auth user's UUID in `public.profiles` with role `admin` (see the commented SQL at the end of schema.sql).
- Keep admin access private. Never put a Supabase service-role key in browser code or GitHub.

## Deploy
Import this GitHub repository into Vercel. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables in Vercel Project Settings, then deploy.
