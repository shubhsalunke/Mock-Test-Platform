-- 0001_initial_schema.sql
-- MPSC & Maharashtra Talathi Bharti Mock Test Platform
-- Cloudflare D1 (SQLite-compatible) Initial Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL UNIQUE CHECK(length(email) BETWEEN 5 AND 254),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('admin', 'student')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK(account_status IN ('active', 'blocked')),
  preferred_language TEXT NOT NULL DEFAULT 'mr' CHECK(preferred_language IN ('mr', 'en')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER,
  ip_hash TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  locked_until INTEGER
);

CREATE TABLE IF NOT EXISTS subjects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_mr TEXT NOT NULL CHECK(length(trim(name_mr)) BETWEEN 1 AND 120),
  name_en TEXT NOT NULL CHECK(length(trim(name_en)) BETWEEN 1 AND 120),
  description_mr TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0 CHECK(is_archived IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  name_mr TEXT NOT NULL CHECK(length(trim(name_mr)) BETWEEN 1 AND 160),
  name_en TEXT NOT NULL CHECK(length(trim(name_en)) BETWEEN 1 AND 160),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0 CHECK(is_archived IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(subject_id, slug)
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  current_version_id INTEGER,
  question_format TEXT NOT NULL CHECK(question_format IN (
    'statement_based',
    'match_following',
    'odd_one_out',
    'application_based',
    'direct_mcq'
  )),
  difficulty TEXT NOT NULL DEFAULT 'moderate' CHECK(difficulty IN (
    'easy',
    'moderate',
    'difficult',
    'advanced'
  )),
  verification_status TEXT NOT NULL DEFAULT 'draft' CHECK(verification_status IN (
    'draft',
    'verified',
    'rejected'
  )),
  publication_status TEXT NOT NULL DEFAULT 'draft' CHECK(publication_status IN (
    'draft',
    'published',
    'archived'
  )),
  fingerprint TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS question_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK(version_number >= 1),
  question_text_mr TEXT NOT NULL CHECK(length(trim(question_text_mr)) BETWEEN 5 AND 4000),
  option_a TEXT NOT NULL CHECK(length(trim(option_a)) BETWEEN 1 AND 1000),
  option_b TEXT NOT NULL CHECK(length(trim(option_b)) BETWEEN 1 AND 1000),
  option_c TEXT NOT NULL CHECK(length(trim(option_c)) BETWEEN 1 AND 1000),
  option_d TEXT NOT NULL CHECK(length(trim(option_d)) BETWEEN 1 AND 1000),
  correct_option TEXT NOT NULL CHECK(correct_option IN ('A', 'B', 'C', 'D')),
  explanation_mr TEXT NOT NULL CHECK(length(trim(explanation_mr)) BETWEEN 3 AND 4000),
  source_reference TEXT NOT NULL DEFAULT '',
  source_date TEXT,
  verification_date TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(question_id, version_number)
);

CREATE TABLE IF NOT EXISTS exams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_mr TEXT NOT NULL CHECK(length(trim(title_mr)) BETWEEN 2 AND 200),
  title_en TEXT NOT NULL CHECK(length(trim(title_en)) BETWEEN 2 AND 200),
  description_mr TEXT NOT NULL DEFAULT '',
  exam_type TEXT NOT NULL DEFAULT 'mock' CHECK(exam_type IN ('mock', 'practice', 'subject', 'custom')),
  selection_mode TEXT NOT NULL DEFAULT 'dynamic' CHECK(selection_mode IN ('dynamic', 'fixed')),
  total_questions INTEGER NOT NULL CHECK(total_questions BETWEEN 1 AND 200),
  time_per_question_seconds INTEGER NOT NULL CHECK(time_per_question_seconds BETWEEN 5 AND 300),
  positive_marks REAL NOT NULL CHECK(positive_marks > 0),
  negative_marks REAL NOT NULL CHECK(negative_marks >= 0),
  unanswered_marks REAL NOT NULL DEFAULT 0,
  subject_distribution_json TEXT NOT NULL,
  format_distribution_json TEXT NOT NULL,
  allow_practice_mode INTEGER NOT NULL DEFAULT 1 CHECK(allow_practice_mode IN (0, 1)),
  allow_strict_mode INTEGER NOT NULL DEFAULT 1 CHECK(allow_strict_mode IN (0, 1)),
  randomize_questions INTEGER NOT NULL DEFAULT 1 CHECK(randomize_questions IN (0, 1)),
  randomize_options INTEGER NOT NULL DEFAULT 1 CHECK(randomize_options IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  is_default INTEGER NOT NULL DEFAULT 0 CHECK(is_default IN (0, 1)),
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS exam_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  question_order INTEGER NOT NULL CHECK(question_order >= 1),
  UNIQUE(exam_id, question_id),
  UNIQUE(exam_id, question_order)
);

CREATE TABLE IF NOT EXISTS test_attempts (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  exam_id INTEGER REFERENCES exams(id) ON DELETE SET NULL,
  attempt_type TEXT NOT NULL DEFAULT 'full_mock' CHECK(attempt_type IN (
    'full_mock',
    'refresh',
    'subject_practice',
    'incorrect_practice',
    'bookmarked_practice'
  )),
  mode TEXT NOT NULL CHECK(mode IN ('practice', 'strict')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN (
    'in_progress',
    'paused',
    'completed',
    'abandoned'
  )),
  config_snapshot_json TEXT NOT NULL,
  current_question_order INTEGER NOT NULL DEFAULT 1,
  total_questions INTEGER NOT NULL CHECK(total_questions >= 1),
  paused_at INTEGER,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  active_time_ms INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS attempt_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id TEXT NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  question_version_id INTEGER NOT NULL REFERENCES question_versions(id) ON DELETE RESTRICT,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  question_format TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  question_order INTEGER NOT NULL CHECK(question_order >= 1),
  option_order_json TEXT NOT NULL,
  correct_option_display TEXT NOT NULL CHECK(correct_option_display IN ('A', 'B', 'C', 'D')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN (
    'pending',
    'active',
    'answered',
    'skipped',
    'timeout'
  )),
  started_at INTEGER,
  deadline_at INTEGER,
  remaining_ms_on_pause INTEGER,
  answered_at INTEGER,
  UNIQUE(attempt_id, question_id),
  UNIQUE(attempt_id, question_order)
);

CREATE TABLE IF NOT EXISTS attempt_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id TEXT NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  attempt_question_id INTEGER NOT NULL REFERENCES attempt_questions(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  selected_option_display TEXT CHECK(selected_option_display IN ('A', 'B', 'C', 'D')),
  selected_option_original TEXT CHECK(selected_option_original IN ('A', 'B', 'C', 'D')),
  is_correct INTEGER NOT NULL DEFAULT 0 CHECK(is_correct IN (0, 1)),
  is_skipped INTEGER NOT NULL DEFAULT 0 CHECK(is_skipped IN (0, 1)),
  marks_awarded REAL NOT NULL DEFAULT 0,
  time_taken_ms INTEGER NOT NULL DEFAULT 0,
  answered_at INTEGER NOT NULL,
  UNIQUE(attempt_id, attempt_question_id)
);

CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id TEXT NOT NULL UNIQUE REFERENCES test_attempts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  exam_id INTEGER REFERENCES exams(id) ON DELETE SET NULL,
  mode TEXT NOT NULL CHECK(mode IN ('practice', 'strict')),
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  skipped_count INTEGER NOT NULL,
  attempted_count INTEGER NOT NULL,
  positive_marks REAL NOT NULL,
  negative_marks REAL NOT NULL,
  final_score REAL NOT NULL,
  max_marks REAL NOT NULL,
  percentage REAL NOT NULL,
  accuracy REAL NOT NULL,
  active_time_ms INTEGER NOT NULL,
  performance_level_mr TEXT NOT NULL,
  subject_breakdown_json TEXT NOT NULL,
  format_breakdown_json TEXT NOT NULL,
  strongest_subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  weakest_subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '' CHECK(length(note) <= 500),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(user_id, question_id)
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL DEFAULT 'system',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
-- 0002_indexes.sql
-- Indexes for query performance on Cloudflare D1

CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, account_status);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);

CREATE INDEX IF NOT EXISTS idx_topics_subject ON topics(subject_id, is_archived);

CREATE INDEX IF NOT EXISTS idx_questions_filter ON questions(
  publication_status,
  verification_status,
  subject_id,
  question_format,
  difficulty
);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_fingerprint ON questions(fingerprint);
CREATE INDEX IF NOT EXISTS idx_question_versions_question ON question_versions(question_id, version_number DESC);

CREATE INDEX IF NOT EXISTS idx_exams_published ON exams(is_published, is_default);

CREATE INDEX IF NOT EXISTS idx_attempts_user_status ON test_attempts(user_id, status, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_exam ON test_attempts(exam_id);

CREATE INDEX IF NOT EXISTS idx_attempt_questions_attempt_status ON attempt_questions(attempt_id, status, question_order);
CREATE INDEX IF NOT EXISTS idx_attempt_questions_question ON attempt_questions(question_id);

CREATE INDEX IF NOT EXISTS idx_attempt_answers_attempt ON attempt_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_attempt_answers_question ON attempt_answers(question_id, is_correct);

CREATE INDEX IF NOT EXISTS idx_results_user_completed ON results(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_results_exam ON results(exam_id);
CREATE INDEX IF NOT EXISTS idx_results_completed ON results(completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
-- 0003_default_settings.sql
-- Default global examination pattern & configuration

INSERT OR IGNORE INTO settings (key, value_json, description) VALUES
  ('default_total_questions', '90', 'Default total questions per full mock test'),
  ('default_time_per_question_seconds', '25', 'Default countdown timer seconds per question'),
  ('default_positive_marks', '1', 'Marks awarded for each correct answer'),
  ('default_negative_marks', '0.25', 'Marks deducted for each incorrect answer'),
  ('default_unanswered_marks', '0', 'Marks for unanswered/skipped questions'),
  ('default_subject_distribution', '{"history":10,"geography":10,"economics":10,"science":14,"constitution":14,"current-affairs":16,"arithmetic-reasoning":16}', 'Default subject-wise question quota'),
  ('default_format_distribution', '{"statement_based":26,"match_following":13,"odd_one_out":13,"application_based":19,"direct_mcq":19}', 'Default question-format-wise quota'),
  ('allow_practice_mode', 'true', 'Allow students to start Practice Mode tests'),
  ('allow_strict_mode', 'true', 'Allow students to start Strict Exam Mode tests'),
  ('randomize_questions', 'true', 'Randomize question order for each attempt'),
  ('randomize_options', 'true', 'Randomize A/B/C/D options per question while preserving answer mapping'),
  ('warning_seconds_orange', '10', 'Remaining seconds threshold for orange warning timer'),
  ('warning_seconds_red', '5', 'Remaining seconds threshold for red critical timer'),
  ('allow_sound_default', 'true', 'Play warning beep during final 3 seconds by default'),
  ('platform_name_mr', '"MPSC व तलाठी भरती सराव परीक्षा"', 'Platform display title in Marathi'),
  ('platform_name_en', '"MPSC & Talathi Bharti Mock Test Platform"', 'Platform display title in English');

INSERT OR IGNORE INTO exams (
  slug,
  title_mr,
  title_en,
  description_mr,
  exam_type,
  selection_mode,
  total_questions,
  time_per_question_seconds,
  positive_marks,
  negative_marks,
  unanswered_marks,
  subject_distribution_json,
  format_distribution_json,
  allow_practice_mode,
  allow_strict_mode,
  randomize_questions,
  randomize_options,
  is_published,
  is_default
) VALUES (
  'mpsc-talathi-full-mock-90',
  'MPSC व तलाठी भरती संपूर्ण सराव परीक्षा (90 प्रश्न)',
  'MPSC & Talathi Bharti Full Mock Test (90 Questions)',
  '90 प्रश्न, 90 गुण, प्रत्येकी 25 सेकंद (एकूण 37 मिनिटे 30 सेकंद सक्रिय वेळ). बरोबर उत्तरास +1 गुण, चुकीच्या उत्तरास -0.25 गुण.',
  'mock',
  'dynamic',
  90,
  25,
  1,
  0.25,
  0,
  '{"history":10,"geography":10,"economics":10,"science":14,"constitution":14,"current-affairs":16,"arithmetic-reasoning":16}',
  '{"statement_based":26,"match_following":13,"odd_one_out":13,"application_based":19,"direct_mcq":19}',
  1,
  1,
  1,
  1,
  1,
  1
);
