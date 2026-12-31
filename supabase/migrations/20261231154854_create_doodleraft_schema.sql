/*
# Create DoodleRaft pediatric therapy schema

1. New Tables
- `patients`: child profiles (first_name, initial only for privacy, age, discipline focus, session cadence, notes, active flag).
- `goals`: measurable therapy goals per patient, with discipline, mastery threshold (e.g. 80%), current average accuracy, and streak metadata.
- `activities`: goal-directed games and home program items with discipline, target skill, duration, and materials.
- `sessions`: therapy sessions linking a patient, chosen activities, live trial counts (attempts/correct), a notes field for the clinician, and timestamps.
- `session_goals`: join rows capturing per-goal accuracy captured during a session.

2. Columns
- patients: id, first_name, last_initial, age_years, disciplines (text[]), focus_note, visit_type, weekly_visits, active, created_at, updated_at.
- goals: id, patient_id (FK), title, discipline, mastery_threshold, avg_accuracy, last_worked_at, active, created_at.
- activities: id, title, discipline, target_skill, minutes, materials, description, is_home_program, created_at.
- sessions: id, patient_id (FK), discipline, visit_type, attempts, correct, note, started_at, ended_at.
- session_goals: id, session_id (FK), goal_id (FK), attempts, correct, created_at.

3. Security
- RLS enabled on all five tables.
- No sign-in in this app: policies target `anon, authenticated` with `USING (true)` / `WITH CHECK (true)` because the tool is intentionally single-tenant shared data.
- Grants: SELECT/INSERT/UPDATE/DELETE to anon + authenticated on all tables (service role bypasses RLS but not grants, so it is included too).
*/

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_initial text NOT NULL DEFAULT '',
  age_years int NOT NULL CHECK (age_years BETWEEN 0 AND 22),
  disciplines text[] NOT NULL DEFAULT '{}',
  visit_type text NOT NULL DEFAULT 'clinic',
  weekly_visits int NOT NULL DEFAULT 1,
  focus_note text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  title text NOT NULL,
  discipline text NOT NULL,
  mastery_threshold int NOT NULL DEFAULT 80,
  avg_accuracy int NOT NULL DEFAULT 0,
  last_worked_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  discipline text NOT NULL,
  target_skill text NOT NULL,
  minutes int NOT NULL DEFAULT 10,
  materials text NOT NULL,
  description text NOT NULL,
  is_home_program boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  discipline text NOT NULL,
  visit_type text NOT NULL DEFAULT 'clinic',
  attempts int NOT NULL DEFAULT 0,
  correct int NOT NULL DEFAULT 0,
  note text NOT NULL DEFAULT '',
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);

CREATE TABLE IF NOT EXISTS session_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  goal_id uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  attempts int NOT NULL DEFAULT 0,
  correct int not null DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_goals_patient ON goals(patient_id);
CREATE INDEX IF NOT EXISTS idx_sessions_patient ON sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_session_goals_session ON session_goals(session_id);
CREATE INDEX IF NOT EXISTS idx_session_goals_goal ON session_goals(goal_id);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_goals ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON patients, goals, activities, sessions, session_goals TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "patients_select" ON patients;
CREATE POLICY "patients_select" ON patients FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "patients_insert" ON patients;
CREATE POLICY "patients_insert" ON patients FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "patients_update" ON patients;
CREATE POLICY "patients_update" ON patients FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "patients_delete" ON patients;
CREATE POLICY "patients_delete" ON patients FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "goals_select" ON goals;
CREATE POLICY "goals_select" ON goals FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "goals_insert" ON goals;
CREATE POLICY "goals_insert" ON goals FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "goals_update" ON goals;
CREATE POLICY "goals_update" ON goals FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "goals_delete" ON goals;
CREATE POLICY "goals_delete" ON goals FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "activities_select" ON activities;
CREATE POLICY "activities_select" ON activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "activities_insert" ON activities;
CREATE POLICY "activities_insert" ON activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "activities_update" ON activities;
CREATE POLICY "activities_update" ON activities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "activities_delete" ON activities;
CREATE POLICY "activities_delete" ON activities FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "sessions_select" ON sessions;
CREATE POLICY "sessions_select" ON sessions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "sessions_insert" ON sessions;
CREATE POLICY "sessions_insert" ON sessions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "sessions_update" ON sessions;
CREATE POLICY "sessions_update" ON sessions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "sessions_delete" ON sessions;
CREATE POLICY "sessions_delete" ON sessions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "session_goals_select" ON session_goals;
CREATE POLICY "session_goals_select" ON session_goals FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "session_goals_insert" ON session_goals;
CREATE POLICY "session_goals_insert" ON session_goals FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "session_goals_update" ON session_goals;
CREATE POLICY "session_goals_update" ON session_goals FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "session_goals_delete" ON session_goals;
CREATE POLICY "session_goals_delete" ON session_goals FOR DELETE TO anon, authenticated USING (true);
