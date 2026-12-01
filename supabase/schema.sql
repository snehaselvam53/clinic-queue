-- Clinic Queue database. Run this whole file once in Supabase > SQL Editor.
-- Test data only. Doctor names below are invented.

create table doctors (
  id      uuid primary key default gen_random_uuid(),
  name    text not null,
  code    text not null unique,                       -- letter in queue numbers: A001, B001
  user_id uuid unique references auth.users(id)       -- which login belongs to this doctor
);

create table profiles (
  id   uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('desk', 'doctor'))
);

create table patients (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  age           int  not null check (age between 0 and 120),
  mobile        text not null,
  doctor_id     uuid not null references doctors(id),
  queue_date    date not null default (now() at time zone 'Asia/Kolkata')::date,
  queue_no      int  not null,
  queue_label   text not null,
  status        text not null default 'waiting' check (status in ('waiting', 'called', 'done')),
  registered_at timestamptz not null default now(),
  called_at     timestamptz,
  done_at       timestamptz,
  unique (doctor_id, queue_date, queue_no)            -- the database refuses a repeated number
);

-- Nobody who is signed out can touch these tables.
alter table doctors  enable row level security;
alter table profiles enable row level security;
alter table patients enable row level security;
revoke all on doctors, profiles, patients from anon;
-- Signed-in users may read; row-level security decides which rows they get.
-- There is no insert/update/delete grant: all changes go through the functions below.
grant usage on schema public to anon, authenticated;
grant select on doctors, profiles, patients to authenticated;

-- Helpers: who is asking?
create function my_role() returns text
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create function my_doctor_id() returns uuid
language sql stable security definer set search_path = public as
$$ select id from doctors where user_id = auth.uid() $$;

-- Read rules. There are no insert/update/delete policies, so those are refused;
-- all changes go through the three functions below.
create policy "read own profile"   on profiles for select to authenticated using (id = auth.uid());
create policy "staff read doctors" on doctors  for select to authenticated using (true);
create policy "desk reads all patients" on patients for select to authenticated
  using (my_role() = 'desk');
create policy "doctor reads own patients" on patients for select to authenticated
  using (my_role() = 'doctor' and doctor_id = my_doctor_id());

-- Desk registers a patient. The number is issued here, never typed.
-- "for update" locks the doctor's row, so two desks at the same moment take turns.
create function register_patient(p_name text, p_age int, p_mobile text, p_doctor uuid)
returns patients language plpgsql security definer set search_path = public as $$
declare
  t date := (now() at time zone 'Asia/Kolkata')::date;
  d doctors; n int; r patients;
begin
  if my_role() is distinct from 'desk' then raise exception 'Only the front desk can register patients'; end if;
  select * into d from doctors where id = p_doctor for update;
  if not found then raise exception 'Unknown doctor'; end if;
  select coalesce(max(queue_no), 0) + 1 into n from patients where doctor_id = p_doctor and queue_date = t;
  insert into patients (name, age, mobile, doctor_id, queue_no, queue_label)
  values (p_name, p_age, p_mobile, p_doctor, n, d.code || lpad(n::text, 3, '0'))
  returning * into r;
  return r;
end $$;

-- Doctor calls their own next patient. The doctor id comes from the login, not from the screen,
-- so a doctor cannot call another doctor's patient.
create function call_next() returns patients
language plpgsql security definer set search_path = public as $$
declare
  t date := (now() at time zone 'Asia/Kolkata')::date;
  did uuid := my_doctor_id(); r patients;
begin
  if did is null then raise exception 'Only doctors can call patients'; end if;
  if exists (select 1 from patients where doctor_id = did and queue_date = t and status = 'called')
    then raise exception 'Finish the current patient first'; end if;
  select * into r from patients
   where doctor_id = did and queue_date = t and status = 'waiting'
   order by queue_no limit 1 for update skip locked;
  if not found then raise exception 'No patients are waiting'; end if;
  update patients set status = 'called', called_at = now() where id = r.id returning * into r;
  return r;
end $$;

create function mark_done() returns patients
language plpgsql security definer set search_path = public as $$
declare
  t date := (now() at time zone 'Asia/Kolkata')::date;
  did uuid := my_doctor_id(); r patients;
begin
  if did is null then raise exception 'Only doctors can finish patients'; end if;
  update patients set status = 'done', done_at = now()
   where doctor_id = did and queue_date = t and status = 'called' returning * into r;
  if not found then raise exception 'Nobody is being seen right now'; end if;
  return r;
end $$;

revoke execute on function my_role(), my_doctor_id(), register_patient(text,int,text,uuid), call_next(), mark_done() from public, anon;
grant  execute on function my_role(), my_doctor_id(), register_patient(text,int,text,uuid), call_next(), mark_done() to authenticated;

-- Public waiting-room screen. This view has doctor names and queue numbers only:
-- no patient name, age or mobile. Signed-out people may read the view, and nothing else.
-- Every doctor appears, even with nobody waiting (queue_label is empty then).
create view display_queue as
select d.id as doctor_id, d.name as doctor_name, p.queue_label, p.queue_no, p.status
from doctors d
left join patients p on p.doctor_id = d.id
  and p.queue_date = (now() at time zone 'Asia/Kolkata')::date
  and p.status in ('waiting', 'called');
grant select on display_queue to anon, authenticated;

insert into doctors (name, code) values ('Dr. Ravi', 'A'), ('Dr. Meena', 'B');

-- AFTER you create 3 users in Supabase > Authentication > Users
-- (desk@test.com, doctor1@test.com, doctor2@test.com), run this part:
--
-- insert into profiles (id, role) select id, 'desk'   from auth.users where email = 'desk@test.com';
-- insert into profiles (id, role) select id, 'doctor' from auth.users where email in ('doctor1@test.com','doctor2@test.com');
-- update doctors set user_id = (select id from auth.users where email = 'doctor1@test.com') where code = 'A';
-- update doctors set user_id = (select id from auth.users where email = 'doctor2@test.com') where code = 'B';
