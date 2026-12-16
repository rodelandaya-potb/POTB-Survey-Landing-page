# POTB Survey Admin

Admin page (login + mga sagot ng survey) na gumagamit ng Supabase.

## Setup

1. Gumawa ng project sa https://supabase.com.
2. **SQL Editor** → ilagay at i-run ang laman ng `supabase/schema.sql`.
3. **Authentication → Providers → Email**: i-off ang *Allow new users to sign up* (para admin lang ang may account).
4. **Authentication → Users → Add user**: gumawa ng account para sa bawat admin (email + password).
5. I-run sa SQL Editor (palitan ang email) para gawing admin ang user:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```
6. Kopyahin ang `.env.example` bilang `.env`, at ilagay ang **Project URL** at **anon public key** (Project Settings → API).
7. Patakbuhin:
   ```
   npm install
   npm run dev
   ```
   Bubukas sa http://localhost:5174

## Seguridad

- Ang `anon` key ay pampubliko talaga; ang proteksyon ay galing sa Row Level Security sa `schema.sql`.
- Kahit sino ay puwedeng **mag-submit** ng survey, pero **admin lang** (nasa `admins` table) ang nakakabasa.
- Huwag gamitin ang `service_role` key sa kahit anong frontend.

## Pagkabit sa survey form

Ang public survey ay kailangang mag-insert sa `survey_responses` ng `{ answers: {...} }`
(gamit ang parehong `VITE_SUPABASE_URL` at anon key).
