# CareWell - Clinic Queue Management System

A small CareWell system. The front desk registers patients and the system issues the queue number.
Each doctor calls their own next patient. A public waiting-room screen shows numbers only.

## Live Demo
https://clinic-queue-pkc8.vercel.app/

## Tech Stack
- React
- Vite
- JavaScript
- Supabase
- PostgreSQL
- Vercel
- Git and GitHub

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

- `/` landing and sign-in. Anyone can see the live waiting-room board (numbers only); staff sign in on the right.
- Front desk dashboard: counts, each doctor's queue, patients registered per hour, recent activity. Register a patient (the database issues the queue number) and print a token. Search and filter today's patients.
- Doctor dashboard: Now seeing, Call next, Done, average consultation and wait, up-next list, today's patients. A doctor sees only their own queue.
- `/display`: full-screen public waiting-room screen. Numbers only, updates every 3 seconds, English and Tamil.

## Security in short

- Queue numbers are issued inside the database (`register_patient`) with a lock and a unique key, so two desks never get the same number.
- Patients can be read only by the front desk and by their own doctor (row-level security). Signed-out visitors cannot read the table.
- The public screen reads the `display_queue` view, which has no name, age or mobile.
- Doctors call patients through `call_next()`, which uses the doctor id from the login, so one doctor cannot call another's patient.o

### Additional Features

- QR-based patient self check-in
- Voice announcements for queue numbers
