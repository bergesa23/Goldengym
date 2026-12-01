CREATE TABLE IF NOT EXISTS trainees (
  id VARCHAR(32) PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(120),
  password_hash TEXT NOT NULL,
  gender VARCHAR(20) NOT NULL,
  emergency_contact VARCHAR(40) NOT NULL,
  plan_id VARCHAR(32) NOT NULL,
  plan_name VARCHAR(80) NOT NULL,
  plan_price VARCHAR(40) NOT NULL,
  amount_etb INTEGER NOT NULL DEFAULT 0,
  training_program VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  id_issued BOOLEAN NOT NULL DEFAULT FALSE,
  renewal_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS renewals (
  id SERIAL PRIMARY KEY,
  trainee_id VARCHAR(32) NOT NULL REFERENCES trainees(id) ON DELETE CASCADE,
  plan_id VARCHAR(32) NOT NULL,
  plan_name VARCHAR(80) NOT NULL,
  training_program VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  amount_paid_etb INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id VARCHAR(32) PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('Event', 'News', 'Update')),
  title VARCHAR(180) NOT NULL,
  event_date DATE NOT NULL,
  badge VARCHAR(60) NOT NULL DEFAULT 'Golden Gym',
  summary TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);