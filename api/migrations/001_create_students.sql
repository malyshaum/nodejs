CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  age INT NOT NULL CHECK (age >= 1 AND age <= 120),
  group_id INT NOT NULL CHECK (group_id >= 1 AND group_id <= 50),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_group_id ON students(group_id);
