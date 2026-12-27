-- Re-appliable default settings seed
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
