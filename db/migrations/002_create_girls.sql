CREATE TABLE IF NOT EXISTS girls (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  age SMALLINT NOT NULL CHECK (age >= 18),
  location TEXT NOT NULL,
  phone TEXT NOT NULL,
  services TEXT[] NOT NULL DEFAULT '{}',
  message TEXT NOT NULL DEFAULT '',
  photos TEXT[] NOT NULL DEFAULT '{}',
  email TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS girls_approved_idx ON girls (approved);
CREATE INDEX IF NOT EXISTS girls_email_idx ON girls (email);
