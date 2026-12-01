# Clinic Queue

A small clinic queue system. The front desk registers patients and the system issues the queue number.
Each doctor calls their own next patient. A public waiting-room screen shows numbers only.

Stack: React (Vite), Supabase (PostgreSQL, sign-in, row-level security), Vercel.

## Run it

1. Create a Supabase project. In SQL Editor, run `supabase/schema.sql`.
2. In Authentication > Users, add three test users, then run the commented block at the end of `schema.sql`.
3. Copy `.env.example` to `.env` and fill in the project URL and anon key.
4. `npm install`, then `npm run dev`.

## Test sign-ins (test accounts only)

| Role | Email | Password |
| --- | --- | --- |
| Front desk | desk@test.com | DeskTest#2026 |
| Doctor 1 (Dr. Ravi) | doctor1@test.com | DoctorTest#2026 |
| Doctor 2 (Dr. Meena) | doctor2@test.com | DoctorTest#2026 |

## Status

Done: sign-in with two roles, database rules.
Not finished yet: patient registration screen, doctor queue, public display, today's list.
