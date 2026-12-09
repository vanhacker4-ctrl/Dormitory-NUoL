CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  date_of_birth DATE NOT NULL,
  nationality TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT NOT NULL,
  profile_photo TEXT NOT NULL DEFAULT '',
  university TEXT NOT NULL,
  faculty TEXT NOT NULL,
  major TEXT NOT NULL,
  academic_year SMALLINT NOT NULL CHECK (academic_year BETWEEN 1 AND 6),
  scholarship_status TEXT NOT NULL CHECK (scholarship_status IN ('full', 'partial', 'self_funded')),
  building TEXT NOT NULL,
  floor SMALLINT NOT NULL CHECK (floor IN (1, 2, 3)),
  room_number TEXT NOT NULL,
  bed_number SMALLINT NOT NULL CHECK (bed_number IN (1, 2, 3)),
  check_in_date DATE NOT NULL,
  expected_check_out_date DATE NOT NULL,
  accommodation_status TEXT NOT NULL CHECK (accommodation_status IN ('staying', 'pending', 'checked_out')),
  is_demo_data BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_checkout_after_checkin CHECK (expected_check_out_date > check_in_date)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_students_student_id_lower
  ON students (LOWER(TRIM(student_id)));

CREATE UNIQUE INDEX IF NOT EXISTS uq_students_active_room_bed
  ON students (room_number, bed_number)
  WHERE accommodation_status <> 'checked_out';

CREATE INDEX IF NOT EXISTS idx_students_floor_status
  ON students (floor, accommodation_status);
