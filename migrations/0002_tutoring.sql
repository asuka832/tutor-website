-- Tutoring backend schema (applies to both Neon Postgres and embedded PGLite)

CREATE TABLE IF NOT EXISTS tutoring_bookings (
  id SERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('student', 'parent')),
  student_name TEXT NOT NULL,
  grade TEXT NOT NULL,
  subject TEXT NOT NULL,
  lesson_mode TEXT NOT NULL,
  preferred_slot TEXT NOT NULL,
  contact TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tutoring_bookings_created_at
  ON tutoring_bookings (created_at DESC);

CREATE TABLE IF NOT EXISTS tutoring_note_metrics (
  note_index TEXT PRIMARY KEY,
  view_count INTEGER NOT NULL DEFAULT 0,
  download_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO tutoring_note_metrics (note_index)
VALUES ('01'), ('02'), ('03'), ('04')
ON CONFLICT (note_index) DO NOTHING;

CREATE TABLE IF NOT EXISTS tutoring_lab_metrics (
  card_id TEXT PRIMARY KEY,
  open_count INTEGER NOT NULL DEFAULT 0,
  solve_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO tutoring_lab_metrics (card_id)
VALUES ('fraction'), ('recursion'), ('algebra'), ('volume'), ('vectors'), ('trig'), ('angles')
ON CONFLICT (card_id) DO NOTHING;
