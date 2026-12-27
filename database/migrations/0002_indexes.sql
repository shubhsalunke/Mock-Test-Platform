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
