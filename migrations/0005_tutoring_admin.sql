-- Teacher order-taking admin console & instant notification settings/logs

ALTER TABLE tutoring_bookings
  ADD COLUMN IF NOT EXISTS teacher_notes TEXT NOT NULL DEFAULT '';

ALTER TABLE tutoring_bookings
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS tutoring_notify_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  ntfy_enabled BOOLEAN NOT NULL DEFAULT false,
  ntfy_server TEXT NOT NULL DEFAULT 'https://ntfy.sh',
  ntfy_topic TEXT NOT NULL DEFAULT '',
  webhook_enabled BOOLEAN NOT NULL DEFAULT false,
  webhook_url TEXT NOT NULL DEFAULT '',
  resend_enabled BOOLEAN NOT NULL DEFAULT false,
  resend_api_key TEXT NOT NULL DEFAULT '',
  resend_to TEXT NOT NULL DEFAULT '',
  resend_from TEXT NOT NULL DEFAULT 'onboarding@resend.dev',
  telegram_enabled BOOLEAN NOT NULL DEFAULT false,
  telegram_bot_token TEXT NOT NULL DEFAULT '',
  telegram_chat_id TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO tutoring_notify_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS tutoring_notify_logs (
  id SERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ok', 'error')),
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tutoring_notify_logs_created_at
  ON tutoring_notify_logs (created_at DESC);
