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

## Screens

- `/` sign in. The front desk and the doctors each see their own screen.
- Front desk: register a patient (the database issues the queue number), counts, today's list with times.
- Doctor: sees only their own queue, Call next, Done, today's list with times.
- `/display`: public waiting-room screen. Numbers only, updates every 3 seconds, English and Tamil.

## Security in short

- Queue numbers are issued inside the database (`register_patient`) with a lock and a unique key, so two desks never get the same number.
- Patients can be read only by the front desk and by their own doctor (row-level security). Signed-out visitors cannot read the table.
- The public screen reads the `display_queue` view, which has no name, age or mobile.
- Doctors call patients through `call_next()`, which uses the doctor id from the login, so one doctor cannot call another's patient.

## Not finished

Stretch goals: browser voice announcement, QR self check-in, patients per doctor per hour.
