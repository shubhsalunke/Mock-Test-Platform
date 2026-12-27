-- Auto-generated idempotent question bank seed from database/question-bank/*.json
-- Run: npm run db:import or npm run db:seed:local
PRAGMA foreign_keys = ON;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '927077505211f6cebc7872bec1b9ab2f0a96a17142f2135a5a576c81a49fc150', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'percentage'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '927077505211f6cebc7872bec1b9ab2f0a96a17142f2135a5a576c81a49fc150');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने तपासा:
(अ) 400 चे 25% म्हणजे 100.
(ब) एखादी संख्या प्रथम 20% ने वाढवून नंतर 20% ने कमी केल्यास मूळ संख्येत काहीही बदल होत नाही.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', '400 × 25/100 = 100 (बरोबर). परंतु 100 ही संख्या 20% वाढवल्यास 120 होते, आणि 120 मधून 20% (24) वजा केल्यास 96 राहते — म्हणजे 4% घट होते.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '927077505211f6cebc7872bec1b9ab2f0a96a17142f2135a5a576c81a49fc150'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '927077505211f6cebc7872bec1b9ab2f0a96a17142f2135a5a576c81a49fc150' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '888b6148f4ad6d11f7e8526e022f85b798cd6898d74f99f8045b8b01ca5eaa2a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'logical-reasoning'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '888b6148f4ad6d11f7e8526e022f85b798cd6898d74f99f8045b8b01ca5eaa2a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'विधाने:
1. सर्व फुले वनस्पती आहेत.
2. काही वनस्पती झाडे आहेत.
निष्कर्ष:
(अ) सर्व झाडे फुले आहेत.
(ब) काही फुले नक्कीच झाडे आहेत.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'एकही निष्कर्ष निश्चित नाही', 'D', 'फुले हा वनस्पतींचा उपसंच आहे आणि वनस्पती व झाडे यांचा काही भाग सामाईक आहे. त्यामुळे फुले व झाडे यांच्यात थेट निश्चित संबंध सिद्ध होत नाही.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '888b6148f4ad6d11f7e8526e022f85b798cd6898d74f99f8045b8b01ca5eaa2a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '888b6148f4ad6d11f7e8526e022f85b798cd6898d74f99f8045b8b01ca5eaa2a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '9446ea842c7fcdabc0f1debee125d2572c373998ed694a1ae5a14f79a4283fe1', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'average'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9446ea842c7fcdabc0f1debee125d2572c373998ed694a1ae5a14f79a4283fe1');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने तपासा:
(अ) पहिल्या 5 नैसर्गिक संख्यांची (1, 2, 3, 4, 5) सरासरी 3 आहे.
(ब) 10, 20, 30, 40 या संख्यांची सरासरी 20 आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', '(1+2+3+4+5)/5 = 15/5 = 3 (बरोबर). (10+20+30+40)/4 = 100/4 = 25 असते, 20 नाही.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9446ea842c7fcdabc0f1debee125d2572c373998ed694a1ae5a14f79a4283fe1'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9446ea842c7fcdabc0f1debee125d2572c373998ed694a1ae5a14f79a4283fe1' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', 'b2aaf1368ef608bf96adbd8f915a1c36b0a96a7c1268a5951902fb6467252518', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'interest'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b2aaf1368ef608bf96adbd8f915a1c36b0a96a7c1268a5951902fb6467252518');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने तपासा:
(अ) ₹1,000 वर द.सा.द.शे. 10% दराने 2 वर्षांचे सरळ व्याज ₹200 होते.
(ब) त्याच मुद्दल व दरावर 2 वर्षांचे चक्रवाढ व्याज ₹210 होते.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'सरळ व्याज = (1000×10×2)/100 = ₹200. चक्रवाढ व्याज = 1000 × (1.1)² − 1000 = 1210 − 1000 = ₹210.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b2aaf1368ef608bf96adbd8f915a1c36b0a96a7c1268a5951902fb6467252518'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b2aaf1368ef608bf96adbd8f915a1c36b0a96a7c1268a5951902fb6467252518' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '7a64d76129d36fd9774f5da369e2f04a3ba49f6751c74771e0434ee3aa1c84ce', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ratio-proportion'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7a64d76129d36fd9774f5da369e2f04a3ba49f6751c74771e0434ee3aa1c84ce');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'A : B = 2 : 3 आणि एकूण रक्कम ₹500 आहे. विधाने तपासा:
(अ) A चा वाटा ₹200 आहे.
(ब) B चा वाटा ₹300 आहे.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'एकूण भाग = 2 + 3 = 5. एका भागाचे मूल्य = 500/5 = ₹100. म्हणून A = 2×100 = ₹200 आणि B = 3×100 = ₹300.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7a64d76129d36fd9774f5da369e2f04a3ba49f6751c74771e0434ee3aa1c84ce'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7a64d76129d36fd9774f5da369e2f04a3ba49f6751c74771e0434ee3aa1c84ce' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '512f1a13a29ab36b00352c52fd8c7d35d1968fdf4fe6cd3d8cc1a508f2885d4c', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '512f1a13a29ab36b00352c52fd8c7d35d1968fdf4fe6cd3d8cc1a508f2885d4c');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने तपासा:
(अ) 2, 3, 5, 7, 11 ही मूळ संख्यांची (Prime numbers) मालिका आहे.
(ब) 1 ही सर्वात लहान मूळ संख्या आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', '1 ही ना मूळ आहे ना संयुक्त संख्या. सर्वात लहान आणि एकमेव सम मूळ संख्या 2 आहे.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '512f1a13a29ab36b00352c52fd8c7d35d1968fdf4fe6cd3d8cc1a508f2885d4c'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '512f1a13a29ab36b00352c52fd8c7d35d1968fdf4fe6cd3d8cc1a508f2885d4c' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'easy', 'verified', 'published', '5b9eb18e2b1c2703a654609e9a2ba8bae7f6f0803c3a68e7a57ec912525c5de7', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'percentage'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5b9eb18e2b1c2703a654609e9a2ba8bae7f6f0803c3a68e7a57ec912525c5de7');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'टक्केवारी व अपूर्णांक यांच्या योग्य जोड्या जुळवा:
(अ) 25% — (1) 1/2
(ब) 50% — (2) 1/4
(क) 20% — (3) 3/4
(ड) 75% — (4) 1/5', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', '25% = 1/4, 50% = 1/2, 20% = 1/5, 75% = 3/4.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5b9eb18e2b1c2703a654609e9a2ba8bae7f6f0803c3a68e7a57ec912525c5de7'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5b9eb18e2b1c2703a654609e9a2ba8bae7f6f0803c3a68e7a57ec912525c5de7' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', 'c680812e32c88443a3f4b63530f2be26d2068d664c887f29e9f0fbc30c04e33e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'speed-distance'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c680812e32c88443a3f4b63530f2be26d2068d664c887f29e9f0fbc30c04e33e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'सूत्रे व राशी यांच्या योग्य जोड्या जुळवा:
(अ) वेग — (1) मुद्दल × दर × काळ / 100
(ब) सरळ व्याज — (2) अंतर ÷ वेळ
(क) शेकडा नफा — (3) नफा ÷ खरेदी किंमत × 100
(ड) सरासरी — (4) सर्व निरीक्षणांची बेरीज ÷ संख्या', 'अ-2, ब-1, क-3, ड-4', 'अ-1, ब-2, क-3, ड-4', 'अ-2, ब-3, क-1, ड-4', 'अ-4, ब-1, क-3, ड-2', 'A', 'वेग = अंतर/वेळ, सरळ व्याज = (P×R×T)/100, शेकडा नफा = (नफा/ख.किं.)×100, सरासरी = बेरीज/एकूण संख्या.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c680812e32c88443a3f4b63530f2be26d2068d664c887f29e9f0fbc30c04e33e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c680812e32c88443a3f4b63530f2be26d2068d664c887f29e9f0fbc30c04e33e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '601d5f49e1658536b7a770849f8ce3b1a9b0fe91727454e01f2c9afa2c7f2625', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '601d5f49e1658536b7a770849f8ce3b1a9b0fe91727454e01f2c9afa2c7f2625');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'विसंगत संख्या ओळखा: 9, 16, 25, 36, 48, 64', '16', '25', '48', '64', 'C', '9 (3²), 16 (4²), 25 (5²), 36 (6²), 64 (8²) या पूर्ण वर्ग संख्या आहेत. 48 ही पूर्ण वर्ग संख्या नाही (तिथे 49 असायला हवे होते).', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '601d5f49e1658536b7a770849f8ce3b1a9b0fe91727454e01f2c9afa2c7f2625'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '601d5f49e1658536b7a770849f8ce3b1a9b0fe91727454e01f2c9afa2c7f2625' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'f15f1cfccb9230f415f10ea84b7465e031161c925558a38d354988c5804c8eb4', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f15f1cfccb9230f415f10ea84b7465e031161c925558a38d354988c5804c8eb4');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी विसंगत संख्या ओळखा:', '17', '19', '23', '21', 'D', '17, 19 आणि 23 या मूळ संख्या (Prime numbers) आहेत. 21 ही संयुक्त संख्या आहे (3 × 7 = 21).', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f15f1cfccb9230f415f10ea84b7465e031161c925558a38d354988c5804c8eb4'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f15f1cfccb9230f415f10ea84b7465e031161c925558a38d354988c5804c8eb4' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '903aed7dce058de74a201e46dd7603b22c917aecec9088fcf15fe54a61d16127', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'logical-reasoning'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '903aed7dce058de74a201e46dd7603b22c917aecec9088fcf15fe54a61d16127');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी विसंगत शब्द निवडा:', 'चौरस', 'आयत', 'त्रिकोण', 'समभुज चौकोन', 'C', 'चौरस, आयत आणि समभुज चौकोन या चौकोनाच्या (4 बाजू) आकृत्या आहेत. त्रिकोणाला फक्त 3 बाजू असतात.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '903aed7dce058de74a201e46dd7603b22c917aecec9088fcf15fe54a61d16127'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '903aed7dce058de74a201e46dd7603b22c917aecec9088fcf15fe54a61d16127' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', 'bdc51b848fd7c4ce06e1ff18ac24f010a0fe45a2964db758160ba8062b211bca', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'bdc51b848fd7c4ce06e1ff18ac24f010a0fe45a2964db758160ba8062b211bca');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी विसंगत संख्या गट ओळखा: (2, 8), (3, 27), (4, 64), (5, 120)', '(2, 8)', '(3, 27)', '(4, 64)', '(5, 120)', 'D', 'इथे (n, n³) हा संबंध आहे: 2³=8, 3³=27, 4³=64. मात्र 5³=125 असते, 120 नाही.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'bdc51b848fd7c4ce06e1ff18ac24f010a0fe45a2964db758160ba8062b211bca'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'bdc51b848fd7c4ce06e1ff18ac24f010a0fe45a2964db758160ba8062b211bca' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '625ffc5bb3f124d02cd253adfd7dd83b74168a6e01017a5acf428ef879c45331', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'direction-sense'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '625ffc5bb3f124d02cd253adfd7dd83b74168a6e01017a5acf428ef879c45331');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणती उपदिशा (Sub-direction) नाही?', 'ईशान्य', 'आग्नेय', 'नैऋत्य', 'उत्तर', 'D', 'पूर्व, पश्चिम, उत्तर, दक्षिण या मुख्य दिशा आहेत. ईशान्य, आग्नेय, नैऋत्य, वायव्य या उपदिशा आहेत.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '625ffc5bb3f124d02cd253adfd7dd83b74168a6e01017a5acf428ef879c45331'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '625ffc5bb3f124d02cd253adfd7dd83b74168a6e01017a5acf428ef879c45331' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '48f6f1dde68a61d1896d64e456426178e23259c2e6e4c8b6334c406490e93b9f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'logical-reasoning'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '48f6f1dde68a61d1896d64e456426178e23259c2e6e4c8b6334c406490e93b9f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी विसंगत पर्याय निवडा:', 'मीटर', 'किलोमीटर', 'सेंटीमीटर', 'किलोग्रॅम', 'D', 'मीटर, किलोमीटर व सेंटीमीटर ही लांबी मोजण्याची एकके आहेत. किलोग्रॅम हे वस्तुमान (वजन) मोजण्याचे एकक आहे.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '48f6f1dde68a61d1896d64e456426178e23259c2e6e4c8b6334c406490e93b9f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '48f6f1dde68a61d1896d64e456426178e23259c2e6e4c8b6334c406490e93b9f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'easy', 'verified', 'published', '78f951d60c8f138905cb0d61956ce6150a610678fd4e2812cb2d5c0196862f45', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'profit-loss'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '78f951d60c8f138905cb0d61956ce6150a610678fd4e2812cb2d5c0196862f45');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका दुकानदाराने ₹800 ला खरेदी केलेली वस्तू ₹1,000 ला विकली, तर त्याला शेकडा किती नफा झाला?', '20%', '25%', '30%', '15%', 'B', 'नफा = 1000 − 800 = ₹200. शेकडा नफा = (200 / 800) × 100 = 25%.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '78f951d60c8f138905cb0d61956ce6150a610678fd4e2812cb2d5c0196862f45'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '78f951d60c8f138905cb0d61956ce6150a610678fd4e2812cb2d5c0196862f45' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '8748653006b65a87029232bc900b1c6d44c45d67255f585d15b6f3923116f9ee', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'time-work'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8748653006b65a87029232bc900b1c6d44c45d67255f585d15b6f3923116f9ee');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'A एक काम 12 दिवसांत करतो आणि B तेच काम 24 दिवसांत करतो. दोघे मिळून ते काम किती दिवसांत पूर्ण करतील?', '6 दिवस', '8 दिवस', '10 दिवस', '18 दिवस', 'B', '1 दिवसाचे एकत्रित काम = 1/12 + 1/24 = 3/24 = 1/8. म्हणून दोघे मिळून काम 8 दिवसांत पूर्ण करतील.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8748653006b65a87029232bc900b1c6d44c45d67255f585d15b6f3923116f9ee'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8748653006b65a87029232bc900b1c6d44c45d67255f585d15b6f3923116f9ee' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'b4496fd6482b0cafd57237cb4dc6c3bf93b39da7e064a83263b4be9e1f63fab2', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'speed-distance'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b4496fd6482b0cafd57237cb4dc6c3bf93b39da7e064a83263b4be9e1f63fab2');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एक आगगाडी 72 किमी/तास या वेगाने धावत आहे. तिचा वेग मीटर/सेकंद मध्ये किती असेल?', '15 मी/से', '20 मी/से', '25 मी/से', '18 मी/से', 'B', 'किमी/तास चे मी/से मध्ये रूपांतर करण्यासाठी 5/18 ने गुणतात: 72 × (5/18) = 4 × 5 = 20 मी/से.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b4496fd6482b0cafd57237cb4dc6c3bf93b39da7e064a83263b4be9e1f63fab2'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b4496fd6482b0cafd57237cb4dc6c3bf93b39da7e064a83263b4be9e1f63fab2' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '8be7569d8ab291d4578769421623fec2a2812c495850438dcded64a3ba906ea5', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'direction-sense'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8be7569d8ab291d4578769421623fec2a2812c495850438dcded64a3ba906ea5');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'रोहन उत्तरेकडे 4 किमी चालत जातो, नंतर उजवीकडे वळून 3 किमी चालतो. तर तो मूळ स्थानापासून सरळ रेषेत किती अंतरावर आहे?', '7 किमी', '5 किमी', '6 किमी', '4 किमी', 'B', 'पायथागोरस प्रमेयानुसार अंतर = √(4² + 3²) = √(16 + 9) = √25 = 5 किमी.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8be7569d8ab291d4578769421623fec2a2812c495850438dcded64a3ba906ea5'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8be7569d8ab291d4578769421623fec2a2812c495850438dcded64a3ba906ea5' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '5ec2255f3dd95d3ff2a7e527591fe57cd255107c3d1a6513e437da98bb2c38e2', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'blood-relations'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5ec2255f3dd95d3ff2a7e527591fe57cd255107c3d1a6513e437da98bb2c38e2');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका छायाचित्राकडे बोट दाखवत अमित म्हणाला, "ती माझ्या वडिलांच्या एकुलत्या एक भावाची मुलगी आहे." तर ती मुलगी अमितची कोण?', 'बहीण', 'चुलत बहीण', 'काकू', 'आई', 'B', 'वडिलांचे एकुलते एक भाऊ म्हणजे अमितचे काका, आणि त्यांची मुलगी म्हणजे अमितची चुलत बहीण.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5ec2255f3dd95d3ff2a7e527591fe57cd255107c3d1a6513e437da98bb2c38e2'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5ec2255f3dd95d3ff2a7e527591fe57cd255107c3d1a6513e437da98bb2c38e2' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'da94d66e7ea31aadfe0c4df4d2f065663c78c705d0e8139312cddfcf9d072bba', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'percentage'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'da94d66e7ea31aadfe0c4df4d2f065663c78c705d0e8139312cddfcf9d072bba');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका परीक्षेत उत्तीर्ण होण्यासाठी 40% गुण आवश्यक आहेत. राजूला 180 गुण मिळाले आणि तो 20 गुणांनी अनुत्तीर्ण झाला, तर परीक्षेचे एकूण गुण किती होते?', '400', '500', '450', '600', 'B', 'उत्तीर्ण गुण = 180 + 20 = 200. जर 40% = 200, तर 100% = (200 / 40) × 100 = 500 गुण.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'da94d66e7ea31aadfe0c4df4d2f065663c78c705d0e8139312cddfcf9d072bba'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'da94d66e7ea31aadfe0c4df4d2f065663c78c705d0e8139312cddfcf9d072bba' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '19288617bfe4efdecfaf361fbf87d673f3e86a55120d580ac2a33ca598cff4e5', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'interest'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '19288617bfe4efdecfaf361fbf87d673f3e86a55120d580ac2a33ca598cff4e5');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '₹4,000 मुद्दलावर द.सा.द.शे. 5% दराने 3 वर्षांचे सरळ व्याज किती होईल?', '₹500', '₹600', '₹650', '₹450', 'B', 'सरळ व्याज = (4000 × 5 × 3) / 100 = 60000 / 100 = ₹600.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '19288617bfe4efdecfaf361fbf87d673f3e86a55120d580ac2a33ca598cff4e5'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '19288617bfe4efdecfaf361fbf87d673f3e86a55120d580ac2a33ca598cff4e5' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', '9c08340e9f9a384341951f31688951a63ca6609ee6c11453693d032b226480ed', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'profit-loss'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9c08340e9f9a384341951f31688951a63ca6609ee6c11453693d032b226480ed');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका वस्तूची छापील किंमत ₹1,200 आहे. त्यावर 15% सूट दिल्यास विक्री किंमत किती असेल?', '₹1,000', '₹1,020', '₹1,050', '₹1,080', 'B', 'सूट = 1200 × 15/100 = ₹180. विक्री किंमत = 1200 − 180 = ₹1,020.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9c08340e9f9a384341951f31688951a63ca6609ee6c11453693d032b226480ed'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9c08340e9f9a384341951f31688951a63ca6609ee6c11453693d032b226480ed' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '601d017766ee3df69a657ad0b604f5e96856db5b0d3e4ee57366cb05a7cf22a3', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'average'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '601d017766ee3df69a657ad0b604f5e96856db5b0d3e4ee57366cb05a7cf22a3');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '5 विद्यार्थ्यांचे सरासरी गुण 70 आहेत. त्यापैकी 4 विद्यार्थ्यांचे गुण 60, 65, 75 व 80 आहेत, तर पाचव्या विद्यार्थ्याचे गुण किती?', '68', '70', '72', '75', 'B', 'एकूण गुण = 5 × 70 = 350. पहिल्या चार विद्यार्थ्यांची बेरीज = 60+65+75+80 = 280. पाचव्याचे गुण = 350 − 280 = 70.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '601d017766ee3df69a657ad0b604f5e96856db5b0d3e4ee57366cb05a7cf22a3'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '601d017766ee3df69a657ad0b604f5e96856db5b0d3e4ee57366cb05a7cf22a3' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', '1318a226da119d8caef350d05985618c2980db9e5e1afff94e31bb1508103cb8', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ratio-proportion'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '1318a226da119d8caef350d05985618c2980db9e5e1afff94e31bb1508103cb8');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '12 मजूर एक काम 10 दिवसांत करतात, तर तेच काम 15 मजूर किती दिवसांत पूर्ण करतील?', '6 दिवस', '8 दिवस', '9 दिवस', '12 दिवस', 'B', 'व्यस्त प्रमाणानुसार: 12 × 10 = 15 × d ⇒ d = 120 / 15 = 8 दिवस.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '1318a226da119d8caef350d05985618c2980db9e5e1afff94e31bb1508103cb8'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '1318a226da119d8caef350d05985618c2980db9e5e1afff94e31bb1508103cb8' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '4640fbf9dbd165cc36239586d19082edb264a2a88a3208015ca5b7efe836139b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '4640fbf9dbd165cc36239586d19082edb264a2a88a3208015ca5b7efe836139b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मालिका पूर्ण करा: 3, 6, 12, 24, ?', '36', '48', '40', '50', 'B', 'प्रत्येक संख्या मागील संख्येच्या दुप्पट आहे (×2): 24 × 2 = 48.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '4640fbf9dbd165cc36239586d19082edb264a2a88a3208015ca5b7efe836139b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '4640fbf9dbd165cc36239586d19082edb264a2a88a3208015ca5b7efe836139b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '212421c3bd153d3f582e226dea0fcca28a77ae7995ec71639bd92bfcddf707f4', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'coding-decoding'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '212421c3bd153d3f582e226dea0fcca28a77ae7995ec71639bd92bfcddf707f4');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका सांकेतिक भाषेत CAT = 3120 असे लिहितात (A=1, B=2, ... Z=26), तर DOG कसे लिहाल?', '4157', '4167', '4147', '3157', 'A', 'D=4, O=15, G=7. म्हणून DOG = 4157.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '212421c3bd153d3f582e226dea0fcca28a77ae7995ec71639bd92bfcddf707f4'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '212421c3bd153d3f582e226dea0fcca28a77ae7995ec71639bd92bfcddf707f4' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '1551f1f4a59ea46b19baace4c069b025a793409dc9b4fcfbe956bc0c21e3ab59', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'percentage'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '1551f1f4a59ea46b19baace4c069b025a793409dc9b4fcfbe956bc0c21e3ab59');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '250 चे 12% किती होतात?', '25', '30', '35', '28', 'B', '250 × (12 / 100) = 3000 / 100 = 30.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '1551f1f4a59ea46b19baace4c069b025a793409dc9b4fcfbe956bc0c21e3ab59'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '1551f1f4a59ea46b19baace4c069b025a793409dc9b4fcfbe956bc0c21e3ab59' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '46975a33bd55d12aac8fbb969cfb5a00d76ab86d3f33d6fd2714131ed4862419', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'number-series'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '46975a33bd55d12aac8fbb969cfb5a00d76ab86d3f33d6fd2714131ed4862419');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पुढील संख्या कोणती: 2, 6, 12, 20, 30, ?', '40', '42', '44', '46', 'B', 'फरक अनुक्रमे +4, +6, +8, +10 असा वाढतो आहे. पुढचा फरक +12 असेल: 30 + 12 = 42 (किंवा 6×7 = 42).', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '46975a33bd55d12aac8fbb969cfb5a00d76ab86d3f33d6fd2714131ed4862419'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '46975a33bd55d12aac8fbb969cfb5a00d76ab86d3f33d6fd2714131ed4862419' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '97f48532c125dc0a0956928d511b94d6ff338ea259f667620965947c2dfb892a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'speed-distance'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '97f48532c125dc0a0956928d511b94d6ff338ea259f667620965947c2dfb892a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका कारने 50 किमी/तास वेगाने 3 तास 30 मिनिटे प्रवास केला, तर तिने एकूण किती अंतर कापले?', '150 किमी', '175 किमी', '165 किमी', '180 किमी', 'B', 'अंतर = वेग × वेळ = 50 × 3.5 = 175 किमी.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '97f48532c125dc0a0956928d511b94d6ff338ea259f667620965947c2dfb892a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '97f48532c125dc0a0956928d511b94d6ff338ea259f667620965947c2dfb892a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '68fc38b20c55b518dcd3a1329e32ee9999403ae81c92c583d7094ccd11cb8464', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'coding-decoding'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '68fc38b20c55b518dcd3a1329e32ee9999403ae81c92c583d7094ccd11cb8464');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका सांकेतिक भाषेत PEN हे QFO असे लिहितात, तर BOOK कसे लिहाल?', 'CPPL', 'CPPK', 'CQPL', 'BPPL', 'A', 'प्रत्येक अक्षरापुढील (+1) अक्षर घेतले आहे: P→Q, E→F, N→O. त्यानुसार B→C, O→P, O→P, K→L ⇒ CPPL.', 'Original Reasoning Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '68fc38b20c55b518dcd3a1329e32ee9999403ae81c92c583d7094ccd11cb8464'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '68fc38b20c55b518dcd3a1329e32ee9999403ae81c92c583d7094ccd11cb8464' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '23feb2ec3be86b81dd3053c5cc25c58faa4d0eab327948ae7a9b05dc68c13a9f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'average'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '23feb2ec3be86b81dd3053c5cc25c58faa4d0eab327948ae7a9b05dc68c13a9f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '24, 36 आणि 48 यांचा मसावि (HCF) किती आहे?', '6', '12', '18', '24', 'B', '24 = 12×2, 36 = 12×3, 48 = 12×4. तिन्हींना भाग जाणारी सर्वात मोठी संख्या 12 आहे.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '23feb2ec3be86b81dd3053c5cc25c58faa4d0eab327948ae7a9b05dc68c13a9f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '23feb2ec3be86b81dd3053c5cc25c58faa4d0eab327948ae7a9b05dc68c13a9f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '0d01c9e248211e4e05296120a8711e6b3c027922686a4eed257dab189389a798', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ratio-proportion'
WHERE s.slug = 'arithmetic-reasoning'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0d01c9e248211e4e05296120a8711e6b3c027922686a4eed257dab189389a798');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '4 : 12 :: 7 : ? या समीकरणातील प्रश्नचिन्हाच्या जागी कोणती संख्या येईल?', '18', '21', '24', '28', 'B', '4 × 3 = 12, म्हणून 7 × 3 = 21.', 'Original Mathematical Problem — Verified', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0d01c9e248211e4e05296120a8711e6b3c027922686a4eed257dab189389a798'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0d01c9e248211e4e05296120a8711e6b3c027922686a4eed257dab189389a798' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '7eec432e0f0f401f7bfefc1b68b1db40ba7d200695c1c5c422f3caf1aee6face', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'fundamental-rights'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7eec432e0f0f401f7bfefc1b68b1db40ba7d200695c1c5c422f3caf1aee6face');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मूलभूत अधिकारांबाबत खालील विधाने विचारात घ्या:
(अ) मूलभूत अधिकार घटनेच्या भाग III मध्ये अनुच्छेद 12 ते 35 दरम्यान दिले आहेत.
(ब) मालमत्तेचा अधिकार हा सध्या मूलभूत अधिकार आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', '44 व्या घटनादुरुस्तीनुसार (1978) मालमत्तेचा अधिकार मूलभूत अधिकारांच्या यादीतून काढून अनुच्छेद 300A अंतर्गत कायदेशीर अधिकार करण्यात आला आहे.', 'Constitution of India Part III & 44th Amendment', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7eec432e0f0f401f7bfefc1b68b1db40ba7d200695c1c5c422f3caf1aee6face'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7eec432e0f0f401f7bfefc1b68b1db40ba7d200695c1c5c422f3caf1aee6face' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '158b4c21c3c87e46f33712447a220e592f252b91d2dbd9aa9c1748cbaa6d6cd3', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'fundamental-duties'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '158b4c21c3c87e46f33712447a220e592f252b91d2dbd9aa9c1748cbaa6d6cd3');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मूलभूत कर्तव्यांबाबत खालील विधाने तपासा:
(अ) 42 व्या घटनादुरुस्तीने (1976) घटनेत भाग IVA आणि अनुच्छेद 51A जोडण्यात आले.
(ब) ही तरतूद स्वर्णसिंग समितीच्या शिफारशीनुसार समाविष्ट करण्यात आली.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', 'स्वर्णसिंग समितीच्या शिफारशीनुसार 42 व्या घटनादुरुस्तीने 10 मूलभूत कर्तव्ये जोडली गेली. नंतर 86 व्या घटनादुरुस्तीने (2002) 11 वे कर्तव्य जोडण्यात आले.', 'Constitution of India Article 51A', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '158b4c21c3c87e46f33712447a220e592f252b91d2dbd9aa9c1748cbaa6d6cd3'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '158b4c21c3c87e46f33712447a220e592f252b91d2dbd9aa9c1748cbaa6d6cd3' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '2e30a083cc60646fb97f6a44134589ec4bb29f2ba7090bdba6be8b8e8f4fc28d', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'dpsp'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2e30a083cc60646fb97f6a44134589ec4bb29f2ba7090bdba6be8b8e8f4fc28d');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'राज्याच्या मार्गदर्शक तत्त्वांबाबत (DPSP) खालील विधाने विचारात घ्या:
(अ) ती घटनेच्या भाग IV मध्ये (अनुच्छेद 36 ते 51) आहेत आणि ती न्यायालयीनदृष्ट्या अंमलात आणण्याजोगी (Justiciable) नाहीत.
(ब) ही तत्त्वे आयरिश राज्यघटनेवरून स्वीकारलेली आहेत.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'अनुच्छेद 37 नुसार मार्गदर्शक तत्त्वे न्यायालयात दावा करण्याजोगी नसली तरी देशाच्या शासनकारभारात ती मूलभूत आहेत. ती आयर्लंडच्या राज्यघटनेतून घेतली आहेत.', 'Constitution of India Part IV', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2e30a083cc60646fb97f6a44134589ec4bb29f2ba7090bdba6be8b8e8f4fc28d'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2e30a083cc60646fb97f6a44134589ec4bb29f2ba7090bdba6be8b8e8f4fc28d' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '9f21f5b5b1cc0e11937f313bbff901afe25a891b54788c15a35a81f24ae24168', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'parliament-legislature'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9f21f5b5b1cc0e11937f313bbff901afe25a891b54788c15a35a81f24ae24168');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय संसदेबाबत खालील विधाने तपासा:
(अ) राज्यसभा हे स्थायी सभागृह असून ते कधीही विसर्जित होत नाही.
(ब) धनविधेयक (Money Bill) प्रथम राज्यसभेतही सादर करता येते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'अनुच्छेद 109 नुसार धनविधेयक केवळ लोकसभेतच, राष्ट्रपतींच्या पूर्वसंमतीने सादर करता येते. राज्यसभा त्याला 14 दिवसांपेक्षा जास्त रोखू शकत नाही.', 'Constitution of India Articles 83 & 109', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9f21f5b5b1cc0e11937f313bbff901afe25a891b54788c15a35a81f24ae24168'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9f21f5b5b1cc0e11937f313bbff901afe25a891b54788c15a35a81f24ae24168' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', 'e69e23ccd06193ae678646e1f2fe47ffa2fb8a7aca70ba6c6e3451d24a5e234e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'executives'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'e69e23ccd06193ae678646e1f2fe47ffa2fb8a7aca70ba6c6e3451d24a5e234e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारताच्या राष्ट्रपतींबाबत खालील विधाने विचारात घ्या:
(अ) राष्ट्रपती निवडणूक लढवण्यासाठी किमान वय 35 वर्षे असणे आवश्यक आहे.
(ब) राष्ट्रपती आपला राजीनामा पंतप्रधानांकडे देतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'अनुच्छेद 56 नुसार राष्ट्रपती आपला राजीनामा उपराष्ट्रपतींकडे देतात, पंतप्रधानांकडे नाही.', 'Constitution of India Articles 56 & 58', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'e69e23ccd06193ae678646e1f2fe47ffa2fb8a7aca70ba6c6e3451d24a5e234e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'e69e23ccd06193ae678646e1f2fe47ffa2fb8a7aca70ba6c6e3451d24a5e234e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'f4d1372961d1088a83a1d3e2cea5dd8c2f5558724121499d5471a9d24e131645', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'panchayati-raj'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f4d1372961d1088a83a1d3e2cea5dd8c2f5558724121499d5471a9d24e131645');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पंचायतराज व्यवस्थेबाबत खालील विधाने तपासा:
(अ) 73 व्या घटनादुरुस्तीने (1992) ग्रामपंचायतींना घटनात्मक दर्जा दिला.
(ब) महाराष्ट्रात बलवंतराय मेहता आणि वसंतराव नाईक समित्यांच्या शिफारशींनंतर 1 मे 1962 पासून त्रिस्तरीय पंचायतराज लागू झाले.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'महाराष्ट्र हे पंचायतराज स्वीकारणारे 9 वे राज्य ठरले (1 मे 1962). 73 व्या घटनादुरुस्तीने भाग IX आणि 11 वे परिशिष्ट जोडण्यात आले.', 'Constitution of India 73rd Amendment / MH Panchayati Raj', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f4d1372961d1088a83a1d3e2cea5dd8c2f5558724121499d5471a9d24e131645'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f4d1372961d1088a83a1d3e2cea5dd8c2f5558724121499d5471a9d24e131645' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '9b4c5ddb5ea2643f202a46ea2d8a8fe7ac5ad7f7f8c513885dc3409b290725e7', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'judiciary'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9b4c5ddb5ea2643f202a46ea2d8a8fe7ac5ad7f7f8c513885dc3409b290725e7');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'सर्वोच्च न्यायालयाबाबत खालील विधाने विचारात घ्या:
(अ) अनुच्छेद 32 अंतर्गत मूलभूत अधिकारांच्या संरक्षणासाठी सर्वोच्च न्यायालय प्रादेश (Writs) जारी करू शकते.
(ब) सर्वोच्च न्यायालयाच्या न्यायाधीशांचे निवृत्ती वय 62 वर्षे असते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'सर्वोच्च न्यायालयाच्या न्यायाधीशांचे निवृत्ती वय 65 वर्षे असते. उच्च न्यायालयाच्या न्यायाधीशांचे निवृत्ती वय 62 वर्षे असते.', 'Constitution of India Articles 32 & 124', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9b4c5ddb5ea2643f202a46ea2d8a8fe7ac5ad7f7f8c513885dc3409b290725e7'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9b4c5ddb5ea2643f202a46ea2d8a8fe7ac5ad7f7f8c513885dc3409b290725e7' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'advanced', 'verified', 'published', '2239e7493786fed6ed79ad6ea65f3c03c77951ebdf8e2fbfc5a4474fd066d828', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'amendments'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2239e7493786fed6ed79ad6ea65f3c03c77951ebdf8e2fbfc5a4474fd066d828');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'घटनादुरुस्ती प्रक्रियेबाबत (अनुच्छेद 368) खालील विधाने विचारात घ्या:
(अ) घटनादुरुस्ती विधेयक केवळ संसदेत सादर करता येते, राज्य विधिमंडळात नाही.
(ब) घटनादुरुस्ती विधेयकासाठी संसदेच्या दोन्ही सभागृहांची संयुक्त बैठक घेता येते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'घटनादुरुस्ती विधेयकासाठी संयुक्त बैठकीची (अनुच्छेद 108) कोणतीही तरतूद नाही; प्रत्येक सभागृहाने ते स्वतंत्रपणे विशेष बहुमताने संमत करावे लागते.', 'Constitution of India Article 368', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2239e7493786fed6ed79ad6ea65f3c03c77951ebdf8e2fbfc5a4474fd066d828'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2239e7493786fed6ed79ad6ea65f3c03c77951ebdf8e2fbfc5a4474fd066d828' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '1d558c6e4bc6243e26c3be9f1d965f4958a03bba8ddfd00d478bdddcd7ef54ea', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'constitutional-bodies'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '1d558c6e4bc6243e26c3be9f1d965f4958a03bba8ddfd00d478bdddcd7ef54ea');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारताच्या निवडणूक आयोगाबाबत खालील विधाने तपासा:
(अ) अनुच्छेद 324 अंतर्गत निवडणूक आयोगाची स्थापना केली जाते.
(ब) ग्रामपंचायत व नगरपरिषदेच्या निवडणुका केंद्रीय निवडणूक आयोग घेतो.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'स्थानिक स्वराज्य संस्थांच्या निवडणुका संबंधित राज्याचा ''राज्य निवडणूक आयोग'' (अनुच्छेद 243K/243ZA) घेतो, केंद्रीय निवडणूक आयोग नव्हे.', 'Constitution of India Articles 324 & 243K', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '1d558c6e4bc6243e26c3be9f1d965f4958a03bba8ddfd00d478bdddcd7ef54ea'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '1d558c6e4bc6243e26c3be9f1d965f4958a03bba8ddfd00d478bdddcd7ef54ea' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '4ed9ecf3fc577f2c84c15ad46291ca5bee333583a4e3cf8338f637315648cf77', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'key-articles'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '4ed9ecf3fc577f2c84c15ad46291ca5bee333583a4e3cf8338f637315648cf77');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'आणीबाणीविषयक तरतुदींबाबत खालील विधाने विचारात घ्या:
(अ) अनुच्छेद 352 राष्ट्रीय आणीबाणीशी संबंधित आहे.
(ब) अनुच्छेद 360 आर्थिक आणीबाणीशी संबंधित आहे आणि भारतात आजपर्यंत आर्थिक आणीबाणी कधीही लागू झाली नाही.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'अनुच्छेद 352 (राष्ट्रीय आणीबाणी), 356 (राष्ट्रपती राजवट) आणि 360 (आर्थिक आणीबाणी). भारतात आजवर आर्थिक आणीबाणी लागू केलेली नाही.', 'Constitution of India Part XVIII', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '4ed9ecf3fc577f2c84c15ad46291ca5bee333583a4e3cf8338f637315648cf77'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '4ed9ecf3fc577f2c84c15ad46291ca5bee333583a4e3cf8338f637315648cf77' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '6370612abe37dd5809e88b511d4d56617081ddaa04f207345438c0b649c5d1ed', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'key-articles'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6370612abe37dd5809e88b511d4d56617081ddaa04f207345438c0b649c5d1ed');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'घटनात्मक अनुच्छेद व विषय यांच्या योग्य जोड्या जुळवा:
(अ) अनुच्छेद 14 — (1) अस्पृश्यता निवारण
(ब) अनुच्छेद 17 — (2) कायद्यापुढे समानता
(क) अनुच्छेद 21A — (3) घटनात्मक उपाययोजनांचा अधिकार
(ड) अनुच्छेद 32 — (4) मोफत व सक्तीचे प्राथमिक शिक्षण', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'अनुच्छेद 14: कायद्यापुढे समानता, 17: अस्पृश्यता निवारण, 21A: 6 ते 14 वयोगटातील मुलांना मोफत व सक्तीचे शिक्षण, 32: घटनात्मक उपाययोजनांचा अधिकार.', 'Constitution of India Part III', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6370612abe37dd5809e88b511d4d56617081ddaa04f207345438c0b649c5d1ed'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6370612abe37dd5809e88b511d4d56617081ddaa04f207345438c0b649c5d1ed' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '569e41e50960dd273306de85a15192b788b8146f01518e6e7ba145161e95e021', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'constitutional-bodies'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '569e41e50960dd273306de85a15192b788b8146f01518e6e7ba145161e95e021');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'घटनात्मक संस्था व संबंधित अनुच्छेद जुळवा:
(अ) नियंत्रक व महालेखापरीक्षक (CAG) — (1) अनुच्छेद 280
(ब) वित्त आयोग — (2) अनुच्छेद 148
(क) भारताचे महान्यायवादी — (3) अनुच्छेद 315
(ड) लोकसेवा आयोग (UPSC/MPSC) — (4) अनुच्छेद 76', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'CAG: अनु. 148, वित्त आयोग: अनु. 280, महान्यायवादी (Attorney General): अनु. 76, केंद्रीय व राज्य लोकसेवा आयोग: अनु. 315.', 'Constitution of India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '569e41e50960dd273306de85a15192b788b8146f01518e6e7ba145161e95e021'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '569e41e50960dd273306de85a15192b788b8146f01518e6e7ba145161e95e021' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'difficult', 'verified', 'published', 'c8448ccc8b3a2c7662c98f8297b83c4661160e9801a73d4ab15bda8de31638eb', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'amendments'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c8448ccc8b3a2c7662c98f8297b83c4661160e9801a73d4ab15bda8de31638eb');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महत्त्वाच्या घटनादुरुस्त्या व तरतुदी यांच्या जोड्या जुळवा:
(अ) 61 वी दुरुस्ती — (1) GST लागू
(ब) 73 वी दुरुस्ती — (2) मतदानाचे वय 21 वरून 18 वर्षे
(क) 86 वी दुरुस्ती — (3) ग्रामपंचायतींना घटनात्मक दर्जा
(ड) 101 वी दुरुस्ती — (4) शिक्षणाचा मूलभूत अधिकार (21A)', 'अ-2, ब-3, क-4, ड-1', 'अ-3, ब-2, क-4, ड-1', 'अ-2, ब-4, क-3, ड-1', 'अ-1, ब-3, क-4, ड-2', 'A', '61 वी (1988): मतदानाचे वय 18, 73 वी (1992): पंचायतराज, 86 वी (2002): अनु. 21A, 101 वी (2016): वस्तू व सेवा कर (GST).', 'Constitution of India Amendments', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c8448ccc8b3a2c7662c98f8297b83c4661160e9801a73d4ab15bda8de31638eb'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c8448ccc8b3a2c7662c98f8297b83c4661160e9801a73d4ab15bda8de31638eb' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '8cba21ece9e0e964458e4507481048ad0bbca6384310bd327ae16c1275eda603', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'parliament-legislature'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8cba21ece9e0e964458e4507481048ad0bbca6384310bd327ae16c1275eda603');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'संवैधानिक पदे व किमान वयोमर्यादा यांच्या जोड्या जुळवा:
(अ) लोकसभा सदस्य — (1) 35 वर्षे
(ब) राज्यसभा सदस्य — (2) 25 वर्षे
(क) राष्ट्रपती / राज्यपाल — (3) 21 वर्षे
(ड) ग्रामपंचायत सदस्य — (4) 30 वर्षे', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-3, ब-4, क-1, ड-2', 'A', 'ग्रामपंचायत: 21 वर्षे, लोकसभा/विधानसभा: 25 वर्षे, राज्यसभा/विधानपरिषद: 30 वर्षे, राष्ट्रपती/उपराष्ट्रपती/राज्यपाल: 35 वर्षे.', 'Constitution of India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8cba21ece9e0e964458e4507481048ad0bbca6384310bd327ae16c1275eda603'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8cba21ece9e0e964458e4507481048ad0bbca6384310bd327ae16c1275eda603' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'd5e6e0d0dd7eb4ddef8187df62c196a5eede0a9e268b70ad1f1f52169f5ba59a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'fundamental-rights'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd5e6e0d0dd7eb4ddef8187df62c196a5eede0a9e268b70ad1f1f52169f5ba59a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता अधिकार सध्या भारतीय राज्यघटनेतील मूलभूत अधिकार नाही?', 'समतेचा अधिकार', 'स्वातंत्र्याचा अधिकार', 'धार्मिक स्वातंत्र्याचा अधिकार', 'मालमत्तेचा अधिकार', 'D', '44 व्या घटनादुरुस्तीने मालमत्तेचा अधिकार मूलभूत अधिकारांतून वगळून अनुच्छेद 300A नुसार कायदेशीर अधिकार केला आहे.', 'Constitution of India 44th Amendment', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd5e6e0d0dd7eb4ddef8187df62c196a5eede0a9e268b70ad1f1f52169f5ba59a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd5e6e0d0dd7eb4ddef8187df62c196a5eede0a9e268b70ad1f1f52169f5ba59a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', 'd65b08c3a7d9077b75b7b2c8acf175e0169f78af2d727b26c2bb29e66cbbe207', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'constitutional-bodies'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd65b08c3a7d9077b75b7b2c8acf175e0169f78af2d727b26c2bb29e66cbbe207');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणती संस्था घटनात्मक संस्था (Constitutional Body) नाही?', 'निवडणूक आयोग', 'वित्त आयोग', 'संघ लोकसेवा आयोग (UPSC)', 'नीती आयोग (NITI Aayog)', 'D', 'नीती आयोग ही मंत्रिमंडळाच्या ठरावाद्वारे स्थापन झालेली घटनाबाह्य व गैर-वैधानिक (Non-constitutional, Non-statutory) सल्लागार संस्था आहे.', 'Indian Polity Standard Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd65b08c3a7d9077b75b7b2c8acf175e0169f78af2d727b26c2bb29e66cbbe207'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd65b08c3a7d9077b75b7b2c8acf175e0169f78af2d727b26c2bb29e66cbbe207' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '1f93752a28b3418214a70c341241d1bdc76c50945a46aa4076c31b6324c75c18', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'judiciary'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '1f93752a28b3418214a70c341241d1bdc76c50945a46aa4076c31b6324c75c18');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'अनुच्छेद 32 अंतर्गत जारी केल्या जाणाऱ्या पाच प्रादेशांमध्ये (Writs) खालीलपैकी कशाचा समावेश होत नाही?', 'बंदी प्रत्यक्षीकरण (Habeas Corpus)', 'परमादेश (Mandamus)', 'उत्प्रेषण (Certiorari)', 'अध्यादेश (Ordinance)', 'D', 'पाच प्रादेश: Habeas Corpus, Mandamus, Prohibition, Certiorari आणि Quo-Warranto. अध्यादेश हा राष्ट्रपती/राज्यपाल यांनी अनु. 123/213 नुसार काढलेला तात्पुरता कायदा असतो.', 'Constitution of India Article 32 & 123', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '1f93752a28b3418214a70c341241d1bdc76c50945a46aa4076c31b6324c75c18'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '1f93752a28b3418214a70c341241d1bdc76c50945a46aa4076c31b6324c75c18' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'df7d31ccc933e92f773a280d3213422b379b50b146e93d64b13aa05673f50cd6', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'panchayati-raj'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'df7d31ccc933e92f773a280d3213422b379b50b146e93d64b13aa05673f50cd6');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील त्रिस्तरीय पंचायतराज व्यवस्थेत खालीलपैकी कोणत्या घटकाचा समावेश होत नाही?', 'ग्रामपंचायत', 'पंचायत समिती', 'जिल्हा परिषद', 'महानगरपालिका', 'D', 'महानगरपालिका ही नागरी स्थानिक स्वराज्य संस्था आहे (74 वी घटनादुरुस्ती). ग्रामीण पंचायतराजचे तीन स्तर: ग्रामपंचायत, पंचायत समिती, जिल्हा परिषद.', 'Constitution of India 73rd & 74th Amendments', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'df7d31ccc933e92f773a280d3213422b379b50b146e93d64b13aa05673f50cd6'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'df7d31ccc933e92f773a280d3213422b379b50b146e93d64b13aa05673f50cd6' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'a7bf217be2c98e862aa2a9afab7081a29b393f56e4d8e7e0058f7592a47dfe9b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'fundamental-rights'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a7bf217be2c98e862aa2a9afab7081a29b393f56e4d8e7e0058f7592a47dfe9b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जर एखाद्या नागरिकाच्या मूलभूत अधिकाराचे राज्य संस्थेकडून उल्लंघन झाले, तर तो थेट सर्वोच्च न्यायालयात कोणत्या अनुच्छेदान्वये दाद मागू शकतो?', 'अनुच्छेद 19', 'अनुच्छेद 32', 'अनुच्छेद 44', 'अनुच्छेद 72', 'B', 'डॉ. बाबासाहेब आंबेडकरांनी अनुच्छेद 32 ला ''राज्यघटनेचा आत्मा व हृदय'' म्हटले आहे; या अंतर्गत नागरिक थेट सर्वोच्च न्यायालयात जाऊ शकतो.', 'Constitution of India Article 32', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a7bf217be2c98e862aa2a9afab7081a29b393f56e4d8e7e0058f7592a47dfe9b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a7bf217be2c98e862aa2a9afab7081a29b393f56e4d8e7e0058f7592a47dfe9b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'dbe4713983dd36e51fefa56353016e7d6df1627c4cf978ec28772ec6f483a7a5', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'executives'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'dbe4713983dd36e51fefa56353016e7d6df1627c4cf978ec28772ec6f483a7a5');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'संसदेचे अधिवेशन सुरू नसताना तातडीचा कायदा करण्याची गरज भासल्यास राष्ट्रपती कोणत्या अनुच्छेदान्वये अध्यादेश (Ordinance) काढू शकतात?', 'अनुच्छेद 110', 'अनुच्छेद 123', 'अनुच्छेद 143', 'अनुच्छेद 213', 'B', 'अनुच्छेद 123 राष्ट्रपतींना अध्यादेश जारी करण्याचा अधिकार देतो. अनुच्छेद 213 राज्यपालांना राज्यासाठी अध्यादेशाचा अधिकार देतो.', 'Constitution of India Articles 123 & 213', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'dbe4713983dd36e51fefa56353016e7d6df1627c4cf978ec28772ec6f483a7a5'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'dbe4713983dd36e51fefa56353016e7d6df1627c4cf978ec28772ec6f483a7a5' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', '0d9d7eafbae2a04458571e610881ac2e0ae8cf3d5ee0bc299c1bfc95e0322228', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'parliament-legislature'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0d9d7eafbae2a04458571e610881ac2e0ae8cf3d5ee0bc299c1bfc95e0322228');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्राच्या विधानसभेत साध्या विधेयकावर मतदान होताना सत्ताधारी व विरोधी बाजूला समान मते पडली, तर निर्णायक मत (Casting Vote) कोण देऊ शकतात?', 'राज्यपाल', 'विधानसभा अध्यक्ष', 'मुख्यमंत्री', 'उच्च न्यायालयाचे मुख्य न्यायाधीश', 'B', 'अनुच्छेद 189 नुसार समसमान मते पडल्यास सभागृहाचे अध्यक्ष (Speaker) आपले निर्णायक मत देऊ शकतात.', 'Constitution of India Article 189', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0d9d7eafbae2a04458571e610881ac2e0ae8cf3d5ee0bc299c1bfc95e0322228'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0d9d7eafbae2a04458571e610881ac2e0ae8cf3d5ee0bc299c1bfc95e0322228' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '90e5b799e1b1a1ae7a98af7af78e66a4f22012fd39ab1de2fae4d3f6c198664e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'panchayati-raj'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '90e5b799e1b1a1ae7a98af7af78e66a4f22012fd39ab1de2fae4d3f6c198664e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'गावातील जमिनीचे सातबारा (7/12) उतारे, पीक पाहणी आणि महसूल नोंदी ठेवण्याचे काम ग्रामपातळीवर कोणता शासकीय कर्मचारी करतो?', 'गटविकास अधिकारी', 'तलाठी (ग्राम महसूल अधिकारी)', 'जिल्हाधिकारी', 'पोलीस पाटील', 'B', 'तलाठी (आता ग्राम महसूल अधिकारी म्हणून ओळखले जातात) हे ग्रामपातळीवर महसूल व जमीन नोंदी (7/12, 8अ, फेरफार) अद्ययावत ठेवतात.', 'Maharashtra Land Revenue Code 1966', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '90e5b799e1b1a1ae7a98af7af78e66a4f22012fd39ab1de2fae4d3f6c198664e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '90e5b799e1b1a1ae7a98af7af78e66a4f22012fd39ab1de2fae4d3f6c198664e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'd61f764f2a6b9b332b058a469ffd58ae786f793bff17b777ddf016302edcd89a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'key-articles'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd61f764f2a6b9b332b058a469ffd58ae786f793bff17b777ddf016302edcd89a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय राज्यघटनेच्या मसुदा समितीचे अध्यक्ष कोण होते?', 'डॉ. राजेंद्र प्रसाद', 'डॉ. बाबासाहेब आंबेडकर', 'जवाहरलाल नेहरू', 'सरदार वल्लभभाई पटेल', 'B', '29 ऑगस्ट 1947 रोजी नेमलेल्या 7 सदस्यीय मसुदा समितीचे अध्यक्ष डॉ. बाबासाहेब आंबेडकर होते. डॉ. राजेंद्र प्रसाद हे घटना समितीचे स्थायी अध्यक्ष होते.', 'Constituent Assembly Records', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd61f764f2a6b9b332b058a469ffd58ae786f793bff17b777ddf016302edcd89a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd61f764f2a6b9b332b058a469ffd58ae786f793bff17b777ddf016302edcd89a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '5e6867c0f05adfe8e5545394b1b536321fbf0ae547d2bd9b2565a18ee7eaebd4', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'key-articles'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5e6867c0f05adfe8e5545394b1b536321fbf0ae547d2bd9b2565a18ee7eaebd4');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय राज्यघटना पूर्णपणे केव्हा लागू करण्यात आली?', '15 ऑगस्ट 1947', '26 नोव्हेंबर 1949', '26 जानेवारी 1950', '1 मे 1960', 'C', 'राज्यघटना 26 नोव्हेंबर 1949 रोजी स्वीकारण्यात आली (संविधान दिवस), आणि 26 जानेवारी 1950 पासून ती पूर्णपणे लागू झाली (प्रजासत्ताक दिन).', 'Constitution of India Preamble & Article 394', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5e6867c0f05adfe8e5545394b1b536321fbf0ae547d2bd9b2565a18ee7eaebd4'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5e6867c0f05adfe8e5545394b1b536321fbf0ae547d2bd9b2565a18ee7eaebd4' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'def9f0134c02d94723aaf663d0c85bf2d5fa118aec3217de662a3e6774d0029a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'parliament-legislature'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'def9f0134c02d94723aaf663d0c85bf2d5fa118aec3217de662a3e6774d0029a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्र विधानसभेची एकूण निर्वाचित सदस्यसंख्या किती आहे?', '250', '288', '78', '48', 'B', 'महाराष्ट्र विधानसभेत 288 निर्वाचित सदस्य, विधानपरिषदेत 78 सदस्य, लोकसभेत 48 व राज्यसभेत 19 जागा आहेत.', 'Election Commission of India / Maharashtra Vidhan Sabha', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'def9f0134c02d94723aaf663d0c85bf2d5fa118aec3217de662a3e6774d0029a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'def9f0134c02d94723aaf663d0c85bf2d5fa118aec3217de662a3e6774d0029a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'a05debf02e4106a24d3fe0163a36a377ca464ab6ea5e0f6fb7a747d4fa67d4ac', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'executives'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a05debf02e4106a24d3fe0163a36a377ca464ab6ea5e0f6fb7a747d4fa67d4ac');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारताच्या राष्ट्रपतींना पदाची शपथ कोण देतात?', 'पंतप्रधान', 'सर्वोच्च न्यायालयाचे सरन्यायाधीश', 'लोकसभा अध्यक्ष', 'उपराष्ट्रपती', 'B', 'अनुच्छेद 60 नुसार राष्ट्रपतींना भारताचे सरन्यायाधीश (आणि त्यांच्या अनुपस्थितीत ज्येष्ठतम न्यायाधीश) शपथ देतात.', 'Constitution of India Article 60', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a05debf02e4106a24d3fe0163a36a377ca464ab6ea5e0f6fb7a747d4fa67d4ac'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a05debf02e4106a24d3fe0163a36a377ca464ab6ea5e0f6fb7a747d4fa67d4ac' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '320d95fec1877f4b11388ee7a05ad34df7cee7ae85d1dbb18a23be4528e2788a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'panchayati-raj'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '320d95fec1877f4b11388ee7a05ad34df7cee7ae85d1dbb18a23be4528e2788a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'ग्रामपंचायतीचे सचिव म्हणून कोण कार्य करतात?', 'सरपंच', 'ग्रामसेवक (ग्रामपंचायत अधिकारी)', 'तलाठी', 'तहसीलदार', 'B', 'ग्रामसेवक (ग्रामपंचायत अधिकारी) हे राज्य शासनाने नियुक्त केलेले ग्रामपंचायतीचे सचिव असून दैनंदिन प्रशासन व नोंदी सांभाळतात.', 'Maharashtra Village Panchayats Act', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '320d95fec1877f4b11388ee7a05ad34df7cee7ae85d1dbb18a23be4528e2788a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '320d95fec1877f4b11388ee7a05ad34df7cee7ae85d1dbb18a23be4528e2788a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', 'e5994f5a75b8f099b5455dc55094d725e455857a43cf0815cb8749301f6131fc', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'dpsp'
WHERE s.slug = 'constitution'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'e5994f5a75b8f099b5455dc55094d725e455857a43cf0815cb8749301f6131fc');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'समान नागरी कायद्याची (Uniform Civil Code) तरतूद राज्यघटनेच्या कोणत्या अनुच्छेदात आहे?', 'अनुच्छेद 40', 'अनुच्छेद 44', 'अनुच्छेद 45', 'अनुच्छेद 48', 'B', 'अनुच्छेद 44 संपूर्ण देशासाठी समान नागरी कायदा करण्याचे निर्देश देते. अनुच्छेद 40 ग्रामपंचायत संघटनाशी संबंधित आहे.', 'Constitution of India Article 44', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'e5994f5a75b8f099b5455dc55094d725e455857a43cf0815cb8749301f6131fc'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'e5994f5a75b8f099b5455dc55094d725e455857a43cf0815cb8749301f6131fc' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '9a3f8fef92848e55c3ba085cc97648cceffcf084115f26536dd02e373dadaeea', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sci-tech'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9a3f8fef92848e55c3ba085cc97648cceffcf084115f26536dd02e373dadaeea');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'इस्रोच्या ''चांद्रयान-3'' मोहिमेबाबत खालील विधाने विचारात घ्या:
(अ) 23 ऑगस्ट 2023 रोजी विक्रम लँडर चंद्राच्या दक्षिण ध्रुवाजवळ यशस्वीरीत्या उतरले.
(ब) त्यामुळे भारत चंद्राच्या दक्षिण ध्रुवाजवळ उतरणारा पहिला देश ठरला आणि 23 ऑगस्ट हा ''राष्ट्रीय अवकाश दिन'' म्हणून जाहीर केला गेला.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'चांद्रयान-3 मोहिमेमुळे भारत चंद्रावर सॉफ्ट लँडिंग करणारा चौथा आणि दक्षिण ध्रुवाजवळ उतरणारा पहिला देश ठरला. भारत सरकारने 23 ऑगस्ट ''राष्ट्रीय अवकाश दिन'' घोषित केला.', 'ISRO / PIB Official Release (Aug 2023)', '2023-08-23', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9a3f8fef92848e55c3ba085cc97648cceffcf084115f26536dd02e373dadaeea'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9a3f8fef92848e55c3ba085cc97648cceffcf084115f26536dd02e373dadaeea' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '4eb4248890504ce47ebde81b12d0b4d38d38a9c6a953fd3d206850cd414975aa', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sci-tech'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '4eb4248890504ce47ebde81b12d0b4d38d38a9c6a953fd3d206850cd414975aa');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '''आदित्य-L1'' मोहिमेबाबत खालील विधाने तपासा:
(अ) ही भारताची पहिली सूर्याचा अभ्यास करणारी अवकाश मोहीम आहे.
(ब) ती सप्टेंबर 2023 मध्ये PSLV-C57 द्वारे प्रक्षेपित करण्यात आली.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'आदित्य-L1 हे 2 सप्टेंबर 2023 रोजी PSLV-C57 प्रक्षेपकाद्वारे सूर्य-पृथ्वी लॅग्रेंज पॉईंट-1 (L1) कक्षेसाठी प्रक्षेपित करण्यात आले.', 'ISRO Official Mission Profile (Sep 2023)', '2023-09-02', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '4eb4248890504ce47ebde81b12d0b4d38d38a9c6a953fd3d206850cd414975aa'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '4eb4248890504ce47ebde81b12d0b4d38d38a9c6a953fd3d206850cd414975aa' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'c67385c2d20aca06db882c67443f6470bbf053bae5fd826d017895047296a5c7', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c67385c2d20aca06db882c67443f6470bbf053bae5fd826d017895047296a5c7');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '''पीएम-किसान सन्मान निधी'' योजनेबाबत खालील विधाने विचारात घ्या:
(अ) या योजनेअंतर्गत पात्र शेतकरी कुटुंबाला वार्षिक ₹6,000 थेट बँक खात्यात दिले जातात.
(ब) ही रक्कम दरमहा ₹500 या प्रमाणे 12 हप्त्यांत दिली जाते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'PM-KISAN अंतर्गत वार्षिक ₹6,000 ही रक्कम दर चार महिन्यांनी ₹2,000 अशा 3 समान हप्त्यांत थेट लाभ हस्तांतरणाद्वारे (DBT) दिली जाते.', 'PIB / Ministry of Agriculture (PM-KISAN Guidelines)', '2019-02-24', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c67385c2d20aca06db882c67443f6470bbf053bae5fd826d017895047296a5c7'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c67385c2d20aca06db882c67443f6470bbf053bae5fd826d017895047296a5c7' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'fff2896a1c0acd348033dc0be09caa4939936080f33d4924b43e02a257638efe', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fff2896a1c0acd348033dc0be09caa4939936080f33d4924b43e02a257638efe');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '2023 च्या G20 शिखर परिषदेबाबत खालील विधाने तपासा:
(अ) ही परिषद नवी दिल्ली येथील भारत मंडपममध्ये पार पडली.
(ब) या परिषदेत आफ्रिकन युनियनचा G20 चे स्थायी सदस्य म्हणून समावेश झाला.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'सप्टेंबर 2023 मधील नवी दिल्ली G20 परिषदेची संकल्पना ''वसुधैव कुटुंबकम'' होती आणि त्यात आफ्रिकन युनियन स्थायी सदस्य बनले.', 'Ministry of External Affairs / G20 India (Sep 2023)', '2023-09-09', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fff2896a1c0acd348033dc0be09caa4939936080f33d4924b43e02a257638efe'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fff2896a1c0acd348033dc0be09caa4939936080f33d4924b43e02a257638efe' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '2b96b05049a46b6168a822bdb9686532022e0e32e74cbf5d7666455a702a4e01', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'awards'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2b96b05049a46b6168a822bdb9686532022e0e32e74cbf5d7666455a702a4e01');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '2024 मधील भारतरत्न पुरस्काराबाबत खालील विधाने तपासा:
(अ) कृषी शास्त्रज्ञ डॉ. एम. एस. स्वामीनाथन यांना मरणोत्तर भारतरत्न जाहीर झाला.
(ब) बिहारचे माजी मुख्यमंत्री कर्पूरी ठाकूर यांनाही मरणोत्तर भारतरत्न देण्यात आला.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', '2024 मध्ये कर्पूरी ठाकूर, लालकृष्ण अडवाणी, पी. व्ही. नरसिंहराव, चौधरी चरणसिंग आणि डॉ. एम. एस. स्वामीनाथन या 5 मान्यवरांना भारतरत्न जाहीर करण्यात आला.', 'PIB / Rashtrapati Bhavan Official Release (2024)', '2024-02-09', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2b96b05049a46b6168a822bdb9686532022e0e32e74cbf5d7666455a702a4e01'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2b96b05049a46b6168a822bdb9686532022e0e32e74cbf5d7666455a702a4e01' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'f4d01db495fd42c73a46de280acd8e0c2899b180a7ffdb0788fc4a2080f8d441', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f4d01db495fd42c73a46de280acd8e0c2899b180a7ffdb0788fc4a2080f8d441');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '''आयुष्मान भारत (PM-JAY)'' योजनेबाबत खालील विधाने तपासा:
(अ) पात्र कुटुंबांना प्रति वर्ष ₹5 लाखांपर्यंत कॅशलेस आरोग्य विमा संरक्षण दिले जाते.
(ब) हे संरक्षण फक्त सरकारी रुग्णालयांपुरते मर्यादित आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'PM-JAY अंतर्गत पात्र कुटुंबांना सूचीबद्ध सरकारी तसेच खाजगी रुग्णालयांमध्ये प्रति वर्ष ₹5 लाखांपर्यंत द्वितीयक व तृतीयक उपचारांचे संरक्षण मिळते.', 'National Health Authority / PIB', '2018-09-23', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f4d01db495fd42c73a46de280acd8e0c2899b180a7ffdb0788fc4a2080f8d441'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f4d01db495fd42c73a46de280acd8e0c2899b180a7ffdb0788fc4a2080f8d441' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'a1765c1d257f882d15aeba98865701f3e08bfbecff9a971ebe5944150ae5ba69', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mh-current'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a1765c1d257f882d15aeba98865701f3e08bfbecff9a971ebe5944150ae5ba69');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील ''समृद्धी महामार्गाबाबत'' खालील विधाने तपासा:
(अ) या महामार्गाचे अधिकृत नाव ''हिंदुहृदयसम्राट बाळासाहेब ठाकरे महाराष्ट्र समृद्धी महामार्ग'' असे आहे.
(ब) हा महामार्ग मुंबई व नागपूर यांना जोडतो.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'सुमारे 701 किमी लांबीचा हा द्रुतगती महामार्ग नागपूर व मुंबई या शहरांना 10 जिल्ह्यांमधून जोडतो.', 'MSRDC Maharashtra Official Overview', '2022-12-11', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a1765c1d257f882d15aeba98865701f3e08bfbecff9a971ebe5944150ae5ba69'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a1765c1d257f882d15aeba98865701f3e08bfbecff9a971ebe5944150ae5ba69' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '0b18149c8ac77870b66d18768dfdf0e7fa549299b5369e00592f57770c481f8e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sports'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0b18149c8ac77870b66d18768dfdf0e7fa549299b5369e00592f57770c481f8e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पॅरिस ऑलिम्पिक 2024 मधील भारताच्या कामगिरीबाबत खालील विधाने तपासा:
(अ) नेमबाज मनू भाकर हिने एकाच ऑलिम्पिकमध्ये दोन पदके जिंकून ऐतिहासिक कामगिरी केली.
(ब) नीरज चोप्राने भालाफेकीत रौप्यपदक जिंकले.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', 'पॅरिस 2024 ऑलिम्पिकमध्ये भारताने 1 रौप्य व 5 कांस्य अशी एकूण 6 पदके जिंकली. मनू भाकरने दोन कांस्यपदके आणि नीरज चोप्राने रौप्यपदक मिळवले.', 'Olympics.com / PIB Sports Release (Aug 2024)', '2024-08-11', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0b18149c8ac77870b66d18768dfdf0e7fa549299b5369e00592f57770c481f8e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0b18149c8ac77870b66d18768dfdf0e7fa549299b5369e00592f57770c481f8e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'af1b205525714c4a04cf5c8115dc4c843bd5c8640aceff3669b85ccd6f4b7669', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mh-current'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'af1b205525714c4a04cf5c8115dc4c843bd5c8640aceff3669b85ccd6f4b7669');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'अभिजात मराठी भाषेबाबत खालील विधाने विचारात घ्या:
(अ) केंद्र सरकारने ऑक्टोबर 2024 मध्ये मराठी भाषेला ''अभिजात भाषा'' दर्जा मंजूर केला.
(ब) मराठीबरोबरच पाली, प्राकृत, आसामी व बंगाली यांनाही हा दर्जा मिळाला.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', '3 ऑक्टोबर 2024 रोजी केंद्रीय मंत्रिमंडळाने मराठी, पाली, प्राकृत, आसामी व बंगाली या 5 भाषांना अभिजात भाषेचा दर्जा दिला.', 'PIB Union Cabinet Release (Oct 2024)', '2024-10-03', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'af1b205525714c4a04cf5c8115dc4c843bd5c8640aceff3669b85ccd6f4b7669'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'af1b205525714c4a04cf5c8115dc4c843bd5c8640aceff3669b85ccd6f4b7669' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '2b2acc61169915fa8bdec306b31ff37d6f5d00fee11b5d986c16483b7777ab59', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2b2acc61169915fa8bdec306b31ff37d6f5d00fee11b5d986c16483b7777ab59');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय फौजदारी कायद्यातील बदलांबाबत खालील विधाने विचारात घ्या:
(अ) 1 जुलै 2024 पासून भारतीय न्याय संहिता (BNS) लागू झाली.
(ब) तिने जुन्या भारतीय दंड संहितेची (IPC, 1860) जागा घेतली.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'दोन्ही चूक', 'C', '1 जुलै 2024 पासून IPC ऐवजी BNS, CrPC ऐवजी BNSS आणि Indian Evidence Act ऐवजी BSA हे तीन नवीन फौजदारी कायदे लागू झाले.', 'Ministry of Home Affairs / Gazette of India (2024)', '2024-07-01', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2b2acc61169915fa8bdec306b31ff37d6f5d00fee11b5d986c16483b7777ab59'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2b2acc61169915fa8bdec306b31ff37d6f5d00fee11b5d986c16483b7777ab59' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', 'd81386e4e32134c9bb1ec836c082508311328260de62a1f12f9bf4ed37a58392', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd81386e4e32134c9bb1ec836c082508311328260de62a1f12f9bf4ed37a58392');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'सरकारी योजना व त्यांचा उद्देश यांच्या योग्य जोड्या जुळवा:
(अ) स्वच्छ भारत मिशन — (1) डिजिटल सेवा व ब्रॉडबँड जोडणी
(ब) डिजिटल इंडिया — (2) शौचालय निर्मिती व स्वच्छता
(क) बेटी बचाओ बेटी पढाओ — (3) तरुणांना कौशल्य प्रशिक्षण
(ड) प्रधानमंत्री कौशल विकास योजना — (4) बालिका शिक्षण व लिंगगुणोत्तर सुधारणा', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'स्वच्छ भारत: स्वच्छता, डिजिटल इंडिया: डिजिटल पायाभूत सुविधा, बेटी बचाओ बेटी पढाओ: बालिका कल्याण व लिंगगुणोत्तर, कौशल विकास: रोजगारक्षम प्रशिक्षण.', 'Government of India / MyGov Portal', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd81386e4e32134c9bb1ec836c082508311328260de62a1f12f9bf4ed37a58392'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd81386e4e32134c9bb1ec836c082508311328260de62a1f12f9bf4ed37a58392' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '0e2fae726bb0f5b2840b3ad4e9fb824e531d7a7da8f8dfc95a4c0c1c8b2f6f5e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0e2fae726bb0f5b2840b3ad4e9fb824e531d7a7da8f8dfc95a4c0c1c8b2f6f5e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'आंतरराष्ट्रीय संघटना व मुख्यालय यांच्या जोड्या जुळवा:
(अ) संयुक्त राष्ट्र संघ (UN) — (1) जिनेव्हा
(ब) जागतिक आरोग्य संघटना (WHO) — (2) न्यूयॉर्क
(क) आंतरराष्ट्रीय नाणेनिधी (IMF) — (3) पॅरिस
(ड) युनेस्को (UNESCO) — (4) वॉशिंग्टन डी.सी.', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'UN: न्यूयॉर्क, WHO: जिनेव्हा, IMF: वॉशिंग्टन डी.सी., UNESCO: पॅरिस.', 'Official International Organization Profiles', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0e2fae726bb0f5b2840b3ad4e9fb824e531d7a7da8f8dfc95a4c0c1c8b2f6f5e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0e2fae726bb0f5b2840b3ad4e9fb824e531d7a7da8f8dfc95a4c0c1c8b2f6f5e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '52ca62f32b0241b8a61662fd6c949829597c5fcaf391d1ba9c168800ae9d4254', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mh-current'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '52ca62f32b0241b8a61662fd6c949829597c5fcaf391d1ba9c168800ae9d4254');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील महत्त्वाची प्रकल्प/ठिकाणे व वैशिष्ट्य जुळवा:
(अ) अटल सेतू (MTHL) — (1) नवी मुंबई व मुंबईला जोडणारा सर्वात लांब सागरी पूल
(ब) छत्रपती संभाजीनगर — (2) पूर्वीचे नाव औरंगाबाद
(क) धाराशिव — (3) पूर्वीचे नाव उस्मानाबाद
(ड) अहिल्यानगर — (4) पूर्वीचे नाव अहमदनगर', 'अ-1, ब-2, क-3, ड-4', 'अ-2, ब-1, क-3, ड-4', 'अ-1, ब-3, क-2, ड-4', 'अ-4, ब-2, क-3, ड-1', 'A', 'अटल सेतू (मुंबई ट्रान्स हार्बर लिंक) शिवडी-न्हावा शेवा दरम्यान आहे. औरंगाबादचे छत्रपती संभाजीनगर, उस्मानाबादचे धाराशिव आणि अहमदनगरचे अहिल्यानगर असे नामकरण करण्यात आले आहे.', 'Maharashtra Government Gazette Notifications (2023-2024)', '2024-10-01', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '52ca62f32b0241b8a61662fd6c949829597c5fcaf391d1ba9c168800ae9d4254'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '52ca62f32b0241b8a61662fd6c949829597c5fcaf391d1ba9c168800ae9d4254' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'easy', 'verified', 'published', 'f4a6954fcc4968d8de7e8fbf59b7ade2681f78f259c9ebb9cf0c86a668f68b24', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sports'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f4a6954fcc4968d8de7e8fbf59b7ade2681f78f259c9ebb9cf0c86a668f68b24');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खेळाडू व क्रीडाप्रकार यांच्या योग्य जोड्या जुळवा:
(अ) नीरज चोप्रा — (1) नेमबाजी
(ब) पी. व्ही. सिंधू — (2) भालाफेक
(क) मनू भाकर — (3) बुद्धिबळ
(ड) डी. गुकेश — (4) बॅडमिंटन', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-3, ब-4, क-1, ड-2', 'A', 'नीरज चोप्रा: भालाफेक, पी. व्ही. सिंधू: बॅडमिंटन, मनू भाकर: नेमबाजी, डी. गुकेश: बुद्धिबळ (डिसेंबर 2024 मध्ये सर्वात तरुण जागतिक बुद्धिबळ विजेता).', 'FIDE / Olympics Official Records (2024)', '2024-12-12', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f4a6954fcc4968d8de7e8fbf59b7ade2681f78f259c9ebb9cf0c86a668f68b24'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f4a6954fcc4968d8de7e8fbf59b7ade2681f78f259c9ebb9cf0c86a668f68b24' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'd671c8a5e47dd7c6aab7b2cc08843a6ccec21ec9254b24d2f3aa3dbabca57234', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd671c8a5e47dd7c6aab7b2cc08843a6ccec21ec9254b24d2f3aa3dbabca57234');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'BRICS संघटनेच्या मूळ पाच संस्थापक/सुरुवातीच्या सदस्यांपैकी खालीलपैकी कोणता देश नाही?', 'ब्राझील', 'भारत', 'दक्षिण आफ्रिका', 'ऑस्ट्रेलिया', 'D', 'BRICS मधील मूळ 5 देश: ब्राझील, रशिया, भारत, चीन आणि दक्षिण आफ्रिका. ऑस्ट्रेलिया या संघटनेचा सदस्य नाही.', 'MEA India / BRICS Official Profile', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd671c8a5e47dd7c6aab7b2cc08843a6ccec21ec9254b24d2f3aa3dbabca57234'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd671c8a5e47dd7c6aab7b2cc08843a6ccec21ec9254b24d2f3aa3dbabca57234' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '84d3ded7651e2347446c7ef221f0d2d65e667cb76490177c23aa02b99cae76ae', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '84d3ded7651e2347446c7ef221f0d2d65e667cb76490177c23aa02b99cae76ae');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता उपक्रम डिजिटल पेमेंट व्यवस्थेशी संबंधित नाही?', 'UPI', 'BHIM', 'RuPay', 'FASTag वनिकी प्रकल्प', 'D', 'UPI, BHIM व RuPay ही NPCI चे अधिकृत डिजिटल पेमेंट प्लॅटफॉर्म आहेत. ''FASTag वनिकी प्रकल्प'' असा कोणताही डिजिटल पेमेंट उपक्रम नाही (FASTag हे इलेक्ट्रॉनिक टोल संकलनासाठी आहे).', 'NPCI Official Documentation', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '84d3ded7651e2347446c7ef221f0d2d65e667cb76490177c23aa02b99cae76ae'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '84d3ded7651e2347446c7ef221f0d2d65e667cb76490177c23aa02b99cae76ae' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '52d724f7987107f413dc39079f597112495174653b7de60ea18dbc33b58e359f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'awards'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '52d724f7987107f413dc39079f597112495174653b7de60ea18dbc33b58e359f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतातील सर्वोच्च नागरी पुरस्कारांच्या उतरत्या क्रमात खालीलपैकी कोणता पुरस्कार समाविष्ट नाही?', 'भारतरत्न', 'पद्मविभूषण', 'पद्मभूषण', 'परमवीर चक्र', 'D', 'नागरी पुरस्कार: भारतरत्न, पद्मविभूषण, पद्मभूषण आणि पद्मश्री. परमवीर चक्र हा युद्धकाळातील सर्वोच्च लष्करी शौर्य पुरस्कार आहे.', 'Ministry of Home Affairs Awards Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '52d724f7987107f413dc39079f597112495174653b7de60ea18dbc33b58e359f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '52d724f7987107f413dc39079f597112495174653b7de60ea18dbc33b58e359f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'fea67d12f09b13c210a72d24b2f4ce1913a46f96fff1b27e694a9644c88f58ee', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sci-tech'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fea67d12f09b13c210a72d24b2f4ce1913a46f96fff1b27e694a9644c88f58ee');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता भारत सरकारचा अंतराळ किंवा वैज्ञानिक कार्यक्रम नाही?', 'चांद्रयान-3', 'गगनयान', 'आदित्य-L1', 'सागरमाला', 'D', 'चांद्रयान-3, गगनयान व आदित्य-L1 ही ISRO ची अवकाश मोहिमे आहेत. सागरमाला हा बंदरे व सागरी वाहतूक विकासाशी संबंधित कार्यक्रम आहे.', 'ISRO / Ministry of Ports Official Portals', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fea67d12f09b13c210a72d24b2f4ce1913a46f96fff1b27e694a9644c88f58ee'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fea67d12f09b13c210a72d24b2f4ce1913a46f96fff1b27e694a9644c88f58ee' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'af0f535a95996ea0024953a7011765f267c60174a248ab379e69df57d9965993', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'af0f535a95996ea0024953a7011765f267c60174a248ab379e69df57d9965993');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एखाद्या ग्रामीण कुटुंबास वर्षभरात किमान 100 दिवसांच्या अकुशल रोजगाराची कायदेशीर हमी कोणत्या कायद्यांतर्गत दिली जाते?', 'माहितीचा अधिकार कायदा 2005', 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी कायदा (MGNREGA 2005)', 'शिक्षण हक्क कायदा 2009', 'ग्राहक संरक्षण कायदा 2019', 'B', 'MGNREGA (2005) अंतर्गत ग्रामीण भागातील प्रत्येक कुटुंबातील प्रौढ सदस्यांना एका आर्थिक वर्षात किमान 100 दिवसांचा अकुशल मजुरीचा रोजगार हमीने मिळतो.', 'Ministry of Rural Development (MGNREGA Act 2005)', '2005-09-05', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'af0f535a95996ea0024953a7011765f267c60174a248ab379e69df57d9965993'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'af0f535a95996ea0024953a7011765f267c60174a248ab379e69df57d9965993' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '929d87033c00a011174fb2bdf00397d9932a27343dcbd8ee0c72815708163f5a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '929d87033c00a011174fb2bdf00397d9932a27343dcbd8ee0c72815708163f5a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'सरकारी कार्यालयातील माहिती पारदर्शकपणे मिळवण्यासाठी कोणता नागरिक हक्क कायदा 2005 मध्ये लागू केला गेला?', 'माहितीचा अधिकार कायदा (RTI Act, 2005)', 'मोटार वाहन कायदा', 'कंपनी कायदा', 'बँकिंग नियमन कायदा', 'A', 'RTI कायदा 2005 अन्वये नागरिक सार्वजनिक प्राधिकरणाकडून विहित नमुन्यात माहिती मागू शकतात; सामान्यतः 30 दिवसांत माहिती देणे बंधनकारक आहे.', 'DoPT / Right to Information Act 2005', '2005-10-12', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '929d87033c00a011174fb2bdf00397d9932a27343dcbd8ee0c72815708163f5a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '929d87033c00a011174fb2bdf00397d9932a27343dcbd8ee0c72815708163f5a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'eae5e717880f20e098d97221858cc374bb07cd38afd3f46db0011298ba68cb47', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'eae5e717880f20e098d97221858cc374bb07cd38afd3f46db0011298ba68cb47');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'कोणतीही भारतीय संस्था आपल्याला ''डिजिटल स्वाक्षरीसह कायदेशीररीत्या वैध कागदपत्रे'' (ड्रायव्हिंग लायसन्स, मार्कशीट, आधार इ.) मोबाईलवर सुरक्षित ठेवण्यासाठी कोणता शासकीय मंच वापरण्यास सांगते?', 'DigiLocker', 'GeM', 'SWAYAM', 'Diksha', 'A', 'डिजिलॉकर (DigiLocker) हा डिजिटल इंडिया अंतर्गत क्लाउड-आधारित कागदपत्र संग्रह व पडताळणी मंच आहे. त्यात ठेवलेली दस्तऐवजे मूळ कागदपत्रांइतकीच कायदेशीर वैध असतात.', 'MeitY / DigiLocker Official Portal', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'eae5e717880f20e098d97221858cc374bb07cd38afd3f46db0011298ba68cb47'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'eae5e717880f20e098d97221858cc374bb07cd38afd3f46db0011298ba68cb47' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'fb9eea08f8ef6da11f7aef131251a543b67b5d41b814be8e7098507781187ac0', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mh-current'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fb9eea08f8ef6da11f7aef131251a543b67b5d41b814be8e7098507781187ac0');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील शेतकऱ्यांना 7/12 उतारा व जमीन मोजणीच्या माहितीसाठी महाभूलेख पोर्टलसोबतच कोणती ई-प्रणाली उपयोगी पडते?', 'ई-पीक पाहणी व आपले सरकार पोर्टल', 'फक्त परराष्ट्र मंत्रालयाचे पोर्टल', 'रेल्वे तिकीट पोर्टल', 'पासपोर्ट सेवा पोर्टल', 'A', 'महाराष्ट्र महसूल विभागाने ''महाभूलेख'', ''ई-पीक पाहणी'' आणि ''आपले सरकार'' पोर्टलद्वारे शेतकऱ्यांना ऑनलाईन सातबारा, पीक नोंद आणि प्रमाणपत्रे उपलब्ध करून दिली आहेत.', 'Maharashtra Revenue Department Portals', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fb9eea08f8ef6da11f7aef131251a543b67b5d41b814be8e7098507781187ac0'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fb9eea08f8ef6da11f7aef131251a543b67b5d41b814be8e7098507781187ac0' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '8402079e6353717b5eb89bb4dd38cf117c6353c347ecb330c68ba11b69c5890c', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sci-tech'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8402079e6353717b5eb89bb4dd38cf117c6353c347ecb330c68ba11b69c5890c');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'ऑनलाईन बँकिंग फसवणूक किंवा सायबर गुन्हा घडल्यास भारतातील नागरिकांनी तात्काळ तक्रार नोंदवण्यासाठी कोणता राष्ट्रीय हेल्पलाईन क्रमांक वापरावा?', '1930', '108', '101', '139', 'A', '1930 हा राष्ट्रीय सायबर गुन्हे हेल्पलाईन क्रमांक आहे (cybercrime.gov.in). 108 रुग्णवाहिका, 101 अग्निशमन आणि 139 रेल्वे चौकशीसाठी आहे.', 'MHA I4C National Cyber Crime Reporting Portal', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8402079e6353717b5eb89bb4dd38cf117c6353c347ecb330c68ba11b69c5890c'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8402079e6353717b5eb89bb4dd38cf117c6353c347ecb330c68ba11b69c5890c' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'b0eb36d1e78a50abbffe6cae5e04b46a17bf6063529c52616b6ab389124c2339', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'appointments'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b0eb36d1e78a50abbffe6cae5e04b46a17bf6063529c52616b6ab389124c2339');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एखाद्या राज्याचा लोकसेवा आयोग (उदा. MPSC) राज्य शासनाच्या रिक्त पदांसाठी परीक्षा घेतो. त्याच्या अध्यक्षांची नियुक्ती कोण करतात?', 'राज्याचे राज्यपाल', 'राष्ट्रपती', 'मुख्य सचिव', 'विधानसभा अध्यक्ष', 'A', 'अनुच्छेद 316 नुसार राज्य लोकसेवा आयोगाच्या (SPSC/MPSC) अध्यक्ष व सदस्यांची नियुक्ती राज्यपाल करतात, मात्र त्यांना पदावरून दूर करण्याचा अधिकार राष्ट्रपतींकडे असतो.', 'Constitution of India Articles 316 & 317', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b0eb36d1e78a50abbffe6cae5e04b46a17bf6063529c52616b6ab389124c2339'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b0eb36d1e78a50abbffe6cae5e04b46a17bf6063529c52616b6ab389124c2339' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '04ce6d1aac0fd4ee13c59700d0dfebe8e34c5036edd31b9ce81d04c6348d19cf', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sports'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '04ce6d1aac0fd4ee13c59700d0dfebe8e34c5036edd31b9ce81d04c6348d19cf');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '2024 मधील पुरुषांचा ICC T20 विश्वचषक कोणत्या देशाने जिंकला?', 'दक्षिण आफ्रिका', 'ऑस्ट्रेलिया', 'भारत', 'इंग्लंड', 'C', '29 जून 2024 रोजी बार्बाडोस येथे झालेल्या अंतिम सामन्यात भारताने दक्षिण आफ्रिकेचा 7 धावांनी पराभव करून ICC T20 विश्वचषक जिंकला.', 'ICC Official Match Record (June 2024)', '2024-06-29', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '04ce6d1aac0fd4ee13c59700d0dfebe8e34c5036edd31b9ce81d04c6348d19cf'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '04ce6d1aac0fd4ee13c59700d0dfebe8e34c5036edd31b9ce81d04c6348d19cf' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'f9ab3f6a73904ada8ca73db04620b210c57d9d5ddcbce5d87aad907b0be9eaaf', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'awards'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f9ab3f6a73904ada8ca73db04620b210c57d9d5ddcbce5d87aad907b0be9eaaf');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतातील सर्वोच्च क्रीडा पुरस्कार ''मेजर ध्यानचंद खेलरत्न पुरस्कार'' पूर्वी कोणत्या नावाने ओळखला जात होता?', 'अर्जुन पुरस्कार', 'राजीव गांधी खेलरत्न पुरस्कार', 'द्रोणाचार्य पुरस्कार', 'ध्यानचंद जीवनगौरव पुरस्कार', 'B', 'ऑगस्ट 2021 मध्ये राजीव गांधी खेलरत्न पुरस्काराचे नामकरण ''मेजर ध्यानचंद खेलरत्न पुरस्कार'' असे करण्यात आले.', 'Ministry of Youth Affairs and Sports (Aug 2021)', '2021-08-06', '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f9ab3f6a73904ada8ca73db04620b210c57d9d5ddcbce5d87aad907b0be9eaaf'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f9ab3f6a73904ada8ca73db04620b210c57d9d5ddcbce5d87aad907b0be9eaaf' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '176926c7d634569479a2e090aa75c7001db6390a8069631d9f22cd0e088fc85a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'sci-tech'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '176926c7d634569479a2e090aa75c7001db6390a8069631d9f22cd0e088fc85a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय अवकाश संशोधन संस्थेचे (ISRO) मुख्यालय कोठे आहे?', 'हैदराबाद', 'बेंगळुरू', 'श्रीहरिकोटा', 'पुणे', 'B', 'ISRO चे मुख्यालय बेंगळुरू (कर्नाटक) येथे असून सतीश धवन अवकाश प्रक्षेपण केंद्र श्रीहरिकोटा (आंध्र प्रदेश) येथे आहे.', 'ISRO Official Website', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '176926c7d634569479a2e090aa75c7001db6390a8069631d9f22cd0e088fc85a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '176926c7d634569479a2e090aa75c7001db6390a8069631d9f22cd0e088fc85a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '6453ad7c84da0fd1959607fb5d3602af193d857b7b5ff66274da6e75a14d9b49', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mh-current'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6453ad7c84da0fd1959607fb5d3602af193d857b7b5ff66274da6e75a14d9b49');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्राचा राज्य वृक्ष कोणता आहे?', 'वड', 'आंबा', 'पिंपळ', 'साग', 'B', 'महाराष्ट्राची राज्यप्रतीके: राज्यवृक्ष – आंबा, राज्यफूल – ताम्हण (मोठा बोंडारा), राज्यपक्षी – हरियाल, राज्यप्राणी – शेकरू.', 'Maharashtra Government Official Portal', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6453ad7c84da0fd1959607fb5d3602af193d857b7b5ff66274da6e75a14d9b49'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6453ad7c84da0fd1959607fb5d3602af193d857b7b5ff66274da6e75a14d9b49' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '7ab6a55db55bd473da3107b8ec1095cbcf0b0aef5eaa56648ae405a335a7f484', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-international'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7ab6a55db55bd473da3107b8ec1095cbcf0b0aef5eaa56648ae405a335a7f484');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '2028 च्या उन्हाळी ऑलिम्पिक स्पर्धा कोणत्या शहरात आयोजित केल्या जाणार आहेत?', 'टोकियो', 'लॉस एंजेलिस', 'पॅरिस', 'लंडन', 'B', '2024 पॅरिसनंतर 2028 च्या उन्हाळी ऑलिम्पिक स्पर्धा लॉस एंजेलिस (अमेरिका) येथे आणि 2032 मध्ये ब्रिस्बेन (ऑस्ट्रेलिया) येथे होणार आहेत.', 'IOC Official Host Selection', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7ab6a55db55bd473da3107b8ec1095cbcf0b0aef5eaa56648ae405a335a7f484'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7ab6a55db55bd473da3107b8ec1095cbcf0b0aef5eaa56648ae405a335a7f484' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '5ef6dc5f8bb73d164f07e23b1eeabf889ca540dcb9e46fffb1a2a461174c27f9', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'govt-schemes'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5ef6dc5f8bb73d164f07e23b1eeabf889ca540dcb9e46fffb1a2a461174c27f9');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '''जल जीवन मिशन'' चा मुख्य उद्देश प्रत्येक ग्रामीण घराला कोणत्या वर्षापर्यंत नळाद्वारे शुद्ध पाणीपुरवठा करणे हा जाहीर करण्यात आला होता?', '2022', '2024', '2030', '2035', 'B', 'ऑगस्ट 2019 मध्ये सुरू झालेल्या जल जीवन मिशनचा मूळ उद्देश 2024 पर्यंत प्रत्येक ग्रामीण घराला कार्यात्मक नळजोडणी (FHTC) देणे हा होता.', 'Ministry of Jal Shakti (JJM Guidelines 2019)', '2019-08-15', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5ef6dc5f8bb73d164f07e23b1eeabf889ca540dcb9e46fffb1a2a461174c27f9'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5ef6dc5f8bb73d164f07e23b1eeabf889ca540dcb9e46fffb1a2a461174c27f9' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '54754a8729061c06bbc6c5b5f520dcb2ff8600a308a5a91b503edda509cd7f91', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'awards'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '54754a8729061c06bbc6c5b5f520dcb2ff8600a308a5a91b503edda509cd7f91');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'राष्ट्रीय विज्ञान दिन भारतात दरवर्षी 28 फेब्रुवारी रोजी कोणाच्या शोधाच्या स्मरणार्थ साजरा केला जातो?', 'डॉ. ए. पी. जे. अब्दुल कलाम', 'सर सी. व्ही. रमण', 'डॉ. होमी भाभा', 'एस. रामानुजन', 'B', '28 फेब्रुवारी 1928 रोजी सर सी. व्ही. रमण यांनी ''रमण परिणाम'' (Raman Effect) शोधून काढला; त्याबद्दल त्यांना 1930 चे नोबेल पारितोषिक मिळाले.', 'Department of Science and Technology, India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '54754a8729061c06bbc6c5b5f520dcb2ff8600a308a5a91b503edda509cd7f91'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '54754a8729061c06bbc6c5b5f520dcb2ff8600a308a5a91b503edda509cd7f91' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '873a2ffba37d17e1d636df4b721d5f79e50496e56bd2bdef276bf10576612f81', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'appointments'
WHERE s.slug = 'current-affairs'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '873a2ffba37d17e1d636df4b721d5f79e50496e56bd2bdef276bf10576612f81');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारताच्या नव्या संसद भवनाचा (उद्घाटन मे 2023) आराखडा कोणत्या वास्तुविशारद संस्थेने तयार केला?', 'HCP डिझाईन, प्लॅनिंग अँड मॅनेजमेंट', 'CPWD मुंबई', 'ISRO सिव्हिल विंग', 'ASI दिल्ली', 'A', 'नवीन संसद भवनाचे उद्घाटन 28 मे 2023 रोजी झाले. त्याचा त्रिकोणी आराखडा वास्तुविशारद बिमल पटेल यांच्या नेतृत्वाखालील HCP Design ने तयार केला.', 'PIB / Central Vista Official Information (May 2023)', '2023-05-28', '2026-12-23'
FROM questions q
WHERE q.fingerprint = '873a2ffba37d17e1d636df4b721d5f79e50496e56bd2bdef276bf10576612f81'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '873a2ffba37d17e1d636df4b721d5f79e50496e56bd2bdef276bf10576612f81' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '89ce609d39d4655808bbf784e55e027c8971f04394013b8f35d4bbf88761c90b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'banking-system'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '89ce609d39d4655808bbf784e55e027c8971f04394013b8f35d4bbf88761c90b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय रिझर्व्ह बँकेबाबत (RBI) खालील विधाने विचारात घ्या:
(अ) RBI ची स्थापना 1 एप्रिल 1935 रोजी झाली.
(ब) RBI चे राष्ट्रीयीकरण 1 जानेवारी 1949 रोजी करण्यात आले.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', '(अ) आणि (ब) दोन्ही बरोबर', '(अ) आणि (ब) दोन्ही चूक', 'C', 'RBI कायदा 1934 नुसार 1 एप्रिल 1935 रोजी रिझर्व्ह बँकेची स्थापना झाली आणि 1 जानेवारी 1949 रोजी तिचे राष्ट्रीयीकरण करण्यात आले.', 'RBI Official History / NCERT Economics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '89ce609d39d4655808bbf784e55e027c8971f04394013b8f35d4bbf88761c90b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '89ce609d39d4655808bbf784e55e027c8971f04394013b8f35d4bbf88761c90b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '6be79ae727d6d79854e0d984b57461973a113fe2ee39fb4223e8ee880c711192', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'inflation'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6be79ae727d6d79854e0d984b57461973a113fe2ee39fb4223e8ee880c711192');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'चलनवाढीबाबत खालील विधाने तपासा:
(अ) चलनवाढीमुळे पैशाची क्रयशक्ती वाढते.
(ब) चलनवाढ नियंत्रित करण्यासाठी RBI अनेकदा रेपो दरात वाढ करते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'B', 'चलनवाढीमुळे वस्तू महाग होतात आणि पैशाची क्रयशक्ती कमी होते. महागाई नियंत्रणात आणण्यासाठी RBI रेपो दर वाढवून बाजारातील पैशाचा पुरवठा कमी करते.', 'NCERT Class 12 Macroeconomics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6be79ae727d6d79854e0d984b57461973a113fe2ee39fb4223e8ee880c711192'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6be79ae727d6d79854e0d984b57461973a113fe2ee39fb4223e8ee880c711192' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '6931e123b6b0ca6791358d089961170dc29d316e1d5b26887fda8e2cfc5f6f84', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-income'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6931e123b6b0ca6791358d089961170dc29d316e1d5b26887fda8e2cfc5f6f84');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'राष्ट्रीय उत्पन्नाबाबत खालील विधाने विचारात घ्या:
(अ) GDP म्हणजे देशाच्या भौगोलिक सीमेच्या आत एका वर्षात उत्पादित सर्व अंतिम वस्तू व सेवांचे बाजारमूल्य.
(ब) GNP मध्ये परदेशातून मिळणारे निव्वळ घटक उत्पन्न समाविष्ट नसते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'GNP = GDP + परदेशातून मिळणारे निव्वळ घटक उत्पन्न (NFIA). त्यामुळे विधान (ब) चूक असून फक्त (अ) बरोबर आहे.', 'NCERT Class 12 Macroeconomics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6931e123b6b0ca6791358d089961170dc29d316e1d5b26887fda8e2cfc5f6f84'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6931e123b6b0ca6791358d089961170dc29d316e1d5b26887fda8e2cfc5f6f84' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '801c3ca973928d0c8331dd99c589827e3c1f8b471568360f1eea0a140dca9073', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'economic-planning'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '801c3ca973928d0c8331dd99c589827e3c1f8b471568360f1eea0a140dca9073');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'नीती आयोगासंदर्भात खालील विधाने तपासा:
(अ) नीती आयोगाची स्थापना 1 जानेवारी 2015 रोजी नियोजन आयोगाच्या जागी झाली.
(ब) भारताचे पंतप्रधान हे नीती आयोगाचे पदसिद्ध अध्यक्ष असतात.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) आणि (ब) दोन्ही बरोबर', 'एकही बरोबर नाही', 'C', '1 जानेवारी 2015 रोजी NITI (National Institution for Transforming India) आयोगाची स्थापना झाली आणि पंतप्रधान त्याचे पदसिद्ध अध्यक्ष असतात.', 'NITI Aayog Official Overview', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '801c3ca973928d0c8331dd99c589827e3c1f8b471568360f1eea0a140dca9073'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '801c3ca973928d0c8331dd99c589827e3c1f8b471568360f1eea0a140dca9073' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', 'dd44d55f9505093b779ad3f75eaac9b25d025dc43a88325f7c76b55725305627', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'budget'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'dd44d55f9505093b779ad3f75eaac9b25d025dc43a88325f7c76b55725305627');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय अर्थसंकल्पासंदर्भात खालील विधाने विचारात घ्या:
(अ) राज्यघटनेच्या अनुच्छेद 112 मध्ये वार्षिक वित्तीय विवरणपत्राची (अर्थसंकल्प) तरतूद आहे.
(ब) राज्यघटनेत ''बजेट'' हा शब्द स्पष्टपणे नमूद केला आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'अनुच्छेद 112 मध्ये अर्थसंकल्पाचा उल्लेख ''वार्षिक वित्तीय विवरणपत्र'' (Annual Financial Statement) असा आहे; ''बजेट'' हा शब्द घटनेत कुठेही वापरलेला नाही.', 'Constitution of India Article 112', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'dd44d55f9505093b779ad3f75eaac9b25d025dc43a88325f7c76b55725305627'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'dd44d55f9505093b779ad3f75eaac9b25d025dc43a88325f7c76b55725305627' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '95146869ec1ae9c1b234a5f389ed2d84c0ac12a02e79511d7d2bb104c8552ff7', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'indian-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '95146869ec1ae9c1b234a5f389ed2d84c0ac12a02e79511d7d2bb104c8552ff7');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'हरितक्रांतीबाबत खालील विधाने विचारात घ्या:
(अ) भारतात हरितक्रांतीचे जनक डॉ. एम. एस. स्वामीनाथन यांना मानले जाते.
(ब) हरितक्रांतीचा सर्वाधिक प्रारंभिक फायदा गहू व तांदूळ या पिकांना झाला.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', 'एकही नाही', 'C', 'डॉ. एम. एस. स्वामीनाथन यांनी भारतात उच्च उत्पन्न देणाऱ्या बियाणांचा प्रसार केला. 1960 च्या दशकातील हरितक्रांतीचा मोठा लाभ प्रामुख्याने गहू आणि तांदूळ उत्पादनात दिसून आला.', 'NCERT Class 11 Indian Economic Development', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '95146869ec1ae9c1b234a5f389ed2d84c0ac12a02e79511d7d2bb104c8552ff7'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '95146869ec1ae9c1b234a5f389ed2d84c0ac12a02e79511d7d2bb104c8552ff7' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', 'fbecf099d0f7e84cd6034a40c163d4c1d05cf450ed408a7a112388f7cda2dcae', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'economic-planning'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fbecf099d0f7e84cd6034a40c163d4c1d05cf450ed408a7a112388f7cda2dcae');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पंचवार्षिक योजना व मुख्य भर यांच्या योग्य जोड्या जुळवा:
(अ) पहिली योजना — (1) गरिबी हटाव व स्वावलंबन
(ब) दुसरी योजना — (2) कृषी व सिंचन
(क) पाचवी योजना — (3) जड व मूलभूत उद्योग (महालनोबिस प्रतिमान)
(ड) बारावी योजना — (4) जलद, शाश्वत व सर्वसमावेशक विकास', 'अ-2, ब-3, क-1, ड-4', 'अ-3, ब-2, क-1, ड-4', 'अ-2, ब-1, क-3, ड-4', 'अ-1, ब-3, क-2, ड-4', 'A', 'पहिली योजना (1951-56): कृषी, दुसरी (1956-61): जड उद्योग (महालनोबिस प्रतिमान), पाचवी (1974-78): गरिबी निर्मूलन, बारावी (2012-17): जलद, शाश्वत व सर्वसमावेशक विकास.', 'NCERT Class 11 Indian Economic Development', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fbecf099d0f7e84cd6034a40c163d4c1d05cf450ed408a7a112388f7cda2dcae'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fbecf099d0f7e84cd6034a40c163d4c1d05cf450ed408a7a112388f7cda2dcae' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'difficult', 'verified', 'published', '61b7a08b71046d398fe22c4bb2faf97479493cabacfd384abe9a165e2abc568f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'banking-system'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '61b7a08b71046d398fe22c4bb2faf97479493cabacfd384abe9a165e2abc568f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वित्तीय संस्था व स्थापना वर्षे यांच्या योग्य जोड्या जुळवा:
(अ) RBI — (1) 1982
(ब) SBI — (2) 1935
(क) NABARD — (3) 1992 (वैधानिक दर्जा)
(ड) SEBI — (4) 1955', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-3, ब-4, क-1, ड-2', 'A', 'RBI: 1935, SBI: 1 जुलै 1955, NABARD: 12 जुलै 1982, SEBI (वैधानिक दर्जा): 1992.', 'RBI / NABARD / SEBI Official Profiles', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '61b7a08b71046d398fe22c4bb2faf97479493cabacfd384abe9a165e2abc568f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '61b7a08b71046d398fe22c4bb2faf97479493cabacfd384abe9a165e2abc568f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '36757e618ddd58ceb567c19881f2dc2df0ff695a0e0dea932b713ee5e1e27798', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'indian-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '36757e618ddd58ceb567c19881f2dc2df0ff695a0e0dea932b713ee5e1e27798');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'अर्थव्यवस्थेची क्षेत्रे व उदाहरणे यांच्या योग्य जोड्या जुळवा:
(अ) प्राथमिक क्षेत्र — (1) माहिती तंत्रज्ञान व बँकिंग
(ब) द्वितीयक क्षेत्र — (2) शेती व मत्स्यपालन
(क) तृतीयक क्षेत्र — (3) वस्त्रोद्योग व पोलाद निर्मिती
(ड) वित्तीय तूट — (4) एकूण खर्च वजा कर्ज वगळता एकूण जमा', 'अ-2, ब-3, क-1, ड-4', 'अ-3, ब-2, क-1, ड-4', 'अ-2, ब-1, क-3, ड-4', 'अ-1, ब-3, क-2, ड-4', 'A', 'शेती/मत्स्यपालन प्राथमिक, उत्पादन/कारखानदारी द्वितीयक, बँकिंग/आयटी तृतीयक (सेवा) क्षेत्रात येतात. वित्तीय तूट = एकूण खर्च − (महसुली जमा + कर्जेतर भांडवली जमा).', 'NCERT Class 10 & 12 Economics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '36757e618ddd58ceb567c19881f2dc2df0ff695a0e0dea932b713ee5e1e27798'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '36757e618ddd58ceb567c19881f2dc2df0ff695a0e0dea932b713ee5e1e27798' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '6082a290310bee4f4100f2532296d77ae13a1c0ee7856ba6abad2ab9d7f01b69', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6082a290310bee4f4100f2532296d77ae13a1c0ee7856ba6abad2ab9d7f01b69');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील प्रमुख संस्था व मुख्यालय यांच्या जोड्या जुळवा:
(अ) गोखले अर्थशास्त्र संस्था — (1) मुंबई
(ब) बॉम्बे स्टॉक एक्सचेंज (BSE) — (2) पुणे
(क) नॅशनल केमिकल लॅबोरेटरी (NCL) — (3) पुणे
(ड) रिझर्व्ह बँक ऑफ इंडिया (RBI) — (4) मुंबई', 'अ-2, ब-1, क-3, ड-4', 'अ-1, ब-2, क-3, ड-4', 'अ-2, ब-3, क-1, ड-4', 'अ-4, ब-1, क-3, ड-2', 'A', 'गोखले अर्थशास्त्र संस्था व NCL पुणे येथे आहेत, तर BSE आणि RBI चे मुख्यालय मुंबई येथे आहे.', 'Maharashtra Economic Survey Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6082a290310bee4f4100f2532296d77ae13a1c0ee7856ba6abad2ab9d7f01b69'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6082a290310bee4f4100f2532296d77ae13a1c0ee7856ba6abad2ab9d7f01b69' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'fa0b7f71fb7eedef3edd29c282a90fb892d75b893aab3c2856a0c81042a8f32f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'budget'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fa0b7f71fb7eedef3edd29c282a90fb892d75b893aab3c2856a0c81042a8f32f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता कर हा अप्रत्यक्ष कर (Indirect Tax) नाही?', 'वस्तू व सेवा कर (GST)', 'सीमा शुल्क (Customs Duty)', 'उत्पादन शुल्क (Excise Duty)', 'प्राप्तीकर (Income Tax)', 'D', 'प्राप्तीकर हा प्रत्यक्ष कर (Direct Tax) आहे जो व्यक्तीच्या उत्पन्नावर आकारला जातो. GST, सीमा शुल्क व उत्पादन शुल्क हे अप्रत्यक्ष कर आहेत.', 'NCERT Macroeconomics - Government Budget', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fa0b7f71fb7eedef3edd29c282a90fb892d75b893aab3c2856a0c81042a8f32f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fa0b7f71fb7eedef3edd29c282a90fb892d75b893aab3c2856a0c81042a8f32f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '7930ba0523f1e07045925f1064f2964340a87a36e7e3e6309f9e77b6fef29644', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'banking-system'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7930ba0523f1e07045925f1064f2964340a87a36e7e3e6309f9e77b6fef29644');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणते RBI चे चलनविषयक धोरणाचे परिमाणात्मक साधन (Quantitative Tool) नाही?', 'रोख राखीव प्रमाण (CRR)', 'वैधानिक तरलता प्रमाण (SLR)', 'रेपो दर (Repo Rate)', 'नैतिक समजूत (Moral Suasion)', 'D', 'CRR, SLR व रेपो दर ही परिमाणात्मक (Quantitative) साधने आहेत. नैतिक समजूत (Moral Suasion) हे गुणात्मक (Qualitative) पत नियंत्रण साधन आहे.', 'RBI Monetary Policy Framework', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7930ba0523f1e07045925f1064f2964340a87a36e7e3e6309f9e77b6fef29644'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7930ba0523f1e07045925f1064f2964340a87a36e7e3e6309f9e77b6fef29644' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '2c4e16ea507413c89c18817bede7886d8fb6cf24a1e0d2c9b448a14bff4f1db2', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'indian-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2c4e16ea507413c89c18817bede7886d8fb6cf24a1e0d2c9b448a14bff4f1db2');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता पर्याय प्राथमिक क्षेत्राशी संबंधित नाही?', 'शेती', 'खाणकाम', 'वनीकरण', 'बँकिंग सेवा', 'D', 'शेती, खाणकाम व वनीकरण नैसर्गिक संसाधनांवर आधारित असल्याने प्राथमिक क्षेत्रात मोडतात. बँकिंग ही तृतीयक (सेवा) क्षेत्रातील गतिविधी आहे.', 'NCERT Class 10 Economics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2c4e16ea507413c89c18817bede7886d8fb6cf24a1e0d2c9b448a14bff4f1db2'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2c4e16ea507413c89c18817bede7886d8fb6cf24a1e0d2c9b448a14bff4f1db2' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '40f45a4525c5bb7c7989f2c66062c74d3fee32cd3447f4988b312fb40c80a82a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'national-income'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '40f45a4525c5bb7c7989f2c66062c74d3fee32cd3447f4988b312fb40c80a82a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मानव विकास निर्देशांकाच्या (HDI) मोजणीत खालीलपैकी कोणत्या घटकाचा समावेश होत नाही?', 'आयुर्मान (आरोग्य)', 'शिक्षण', 'दरडोई उत्पन्न (राहणीमान)', 'सैन्य खर्च', 'D', 'UNDP चा मानव विकास निर्देशांक (HDI) आरोग्य (आयुर्मान), शिक्षण आणि दरडोई राष्ट्रीय उत्पन्न (GNI per capita) या तीन आयामांवर मोजला जातो.', 'UNDP Human Development Report Methodology', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '40f45a4525c5bb7c7989f2c66062c74d3fee32cd3447f4988b312fb40c80a82a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '40f45a4525c5bb7c7989f2c66062c74d3fee32cd3447f4988b312fb40c80a82a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'b184a20aa3133d85cdf8d348cdb234130eb2f6d1091f4bc2cacb3fab198a5a7b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'banking-system'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b184a20aa3133d85cdf8d348cdb234130eb2f6d1091f4bc2cacb3fab198a5a7b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'अर्थव्यवस्थेत महागाई झपाट्याने वाढत असल्यास रिझर्व्ह बँकेने कोणते पाऊल उचलणे अपेक्षित असते?', 'रेपो दर कमी करणे', 'रेपो दर व CRR वाढवून पैशाचा पुरवठा कमी करणे', 'अधिक नोटा छापून बाजारात सोडणे', 'बँकांना विनातारण कर्ज देण्यास सांगणे', 'B', 'रेपो दर आणि CRR वाढविल्याने कर्जे महाग होतात, बाजारातील अतिरिक्त तरलता कमी होते आणि मागणी नियंत्रित होऊन चलनवाढ घटण्यास मदत होते.', 'NCERT Class 12 Macroeconomics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b184a20aa3133d85cdf8d348cdb234130eb2f6d1091f4bc2cacb3fab198a5a7b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b184a20aa3133d85cdf8d348cdb234130eb2f6d1091f4bc2cacb3fab198a5a7b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'bdfe8cdfe3ec5e4bcb3e586541b5d2940b1ddfb5290df3473660a4f554fe51f0', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'inflation'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'bdfe8cdfe3ec5e4bcb3e586541b5d2940b1ddfb5290df3473660a4f554fe51f0');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एका व्यक्तीचे वार्षिक वेतन 6% ने वाढले, परंतु त्याच वर्षी चलनवाढीचा दर 8% होता. त्या व्यक्तीच्या वास्तविक उत्पन्नावर काय परिणाम होईल?', 'वास्तविक उत्पन्न 2% ने वाढेल', 'वास्तविक उत्पन्न सुमारे 2% ने कमी होईल', 'कोणताही बदल होणार नाही', 'वास्तविक उत्पन्न दुप्पट होईल', 'B', 'वास्तविक उत्पन्न वाढ ≈ नाममात्र उत्पन्न वाढ − चलनवाढ = 6% − 8% = −2%. म्हणजेच त्याची क्रयशक्ती घटते.', 'NCERT Macroeconomics Concept', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'bdfe8cdfe3ec5e4bcb3e586541b5d2940b1ddfb5290df3473660a4f554fe51f0'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'bdfe8cdfe3ec5e4bcb3e586541b5d2940b1ddfb5290df3473660a4f554fe51f0' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'a721693572718dd480786ebd213f7718d2eb36776f925be29e112f52aace5bff', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'budget'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a721693572718dd480786ebd213f7718d2eb36776f925be29e112f52aace5bff');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जेव्हा सरकारच्या महसुली खर्चापेक्षा महसुली उत्पन्न कमी असते, तेव्हा त्या स्थितीस काय म्हणतात?', 'महसुली शिल्लक (Revenue Surplus)', 'महसुली तूट (Revenue Deficit)', 'व्यापार शिल्लक', 'प्राथमिक शिल्लक', 'B', 'महसुली तूट = एकूण महसुली खर्च − एकूण महसुली जमा. खर्च उत्पन्नापेक्षा जास्त असल्यास महसुली तूट निर्माण होते.', 'NCERT Class 12 Macroeconomics', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a721693572718dd480786ebd213f7718d2eb36776f925be29e112f52aace5bff'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a721693572718dd480786ebd213f7718d2eb36776f925be29e112f52aace5bff' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '83ed2bc296fa943f91612b1ad67f7aaa94f4e1b03028a75493a2f377f2fffc1a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '83ed2bc296fa943f91612b1ad67f7aaa94f4e1b03028a75493a2f377f2fffc1a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील शेतकऱ्यांना सहकारी पतपुरवठा संस्थांमार्फत कर्ज देणाऱ्या त्रिस्तरीय रचनेत जिल्हा पातळीवर कोणती संस्था कार्य करते?', 'प्राथमिक कृषी पतपुरवठा संस्था (PACS)', 'जिल्हा मध्यवर्ती सहकारी बँक (DCCB)', 'नाबार्ड', 'भारतीय स्टेट बँक', 'B', 'सहकारी पतपुरवठ्याची त्रिस्तरीय रचना: गावपातळीवर PACS, जिल्हा पातळीवर जिल्हा मध्यवर्ती सहकारी बँक (DCCB) आणि राज्य पातळीवर राज्य सहकारी बँक (MSC Bank).', 'Maharashtra Cooperative Credit Structure', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '83ed2bc296fa943f91612b1ad67f7aaa94f4e1b03028a75493a2f377f2fffc1a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '83ed2bc296fa943f91612b1ad67f7aaa94f4e1b03028a75493a2f377f2fffc1a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '03ca78f33b208e921c6a4258226a3b09454dd5e02f8e72f91326c4d6df7f7cce', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'indian-economy'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '03ca78f33b208e921c6a4258226a3b09454dd5e02f8e72f91326c4d6df7f7cce');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारताने 1991 मध्ये स्वीकारलेल्या LPG धोरणामधील ''LPG'' चा पूर्ण विस्तार काय आहे?', 'लिबरलायझेशन, प्रायव्हेटायझेशन, ग्लोबलायझेशन', 'लिक्विडिटी, प्रॉफिट, ग्रोथ', 'लोकल, पब्लिक, गव्हर्नमेंट', 'लँड, पॉवर, ग्रोथ', 'A', '1991 च्या आर्थिक सुधारणांत उदारीकरण (Liberalisation), खाजगीकरण (Privatisation) आणि जागतिकीकरण (Globalisation) या त्रिसूत्रीचा अवलंब करण्यात आला.', 'NCERT Class 11 Indian Economic Development', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '03ca78f33b208e921c6a4258226a3b09454dd5e02f8e72f91326c4d6df7f7cce'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '03ca78f33b208e921c6a4258226a3b09454dd5e02f8e72f91326c4d6df7f7cce' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'a6f2ba9c39dafa4fcc71b5c735e414889a14a760b117d7f5369b351ea980cc55', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'banking-system'
WHERE s.slug = 'economics'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a6f2ba9c39dafa4fcc71b5c735e414889a14a760b117d7f5369b351ea980cc55');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'कृषी व ग्रामीण विकासासाठी पुनर्वित्तपुरवठा करणारी भारतातील सर्वोच्च बँक कोणती?', 'SIDBI', 'NABARD', 'EXIM बँक', 'SEBI', 'B', 'नाबार्ड (National Bank for Agriculture and Rural Development) ही 12 जुलै 1982 रोजी शिवरामन समितीच्या शिफारशीनुसार स्थापन झालेली सर्वोच्च ग्रामीण विकास बँक आहे.', 'NABARD Official Overview', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a6f2ba9c39dafa4fcc71b5c735e414889a14a760b117d7f5369b351ea980cc55'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a6f2ba9c39dafa4fcc71b5c735e414889a14a760b117d7f5369b351ea980cc55' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '5573b8b3bd589f158e8300eb56cbcc76773dd4d3df68e7aee66708d86d481980', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'rivers-tributaries'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5573b8b3bd589f158e8300eb56cbcc76773dd4d3df68e7aee66708d86d481980');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'गोदावरी नदीबाबत खालील विधाने विचारात घ्या:
(अ) गोदावरी नदीचा उगम नाशिक जिल्ह्यातील त्र्यंबकेश्वर येथे होतो.
(ब) गोदावरी ही भारतातील सर्वात लांब नदी आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'गोदावरीचा उगम त्र्यंबकेश्वर येथे होतो. ती द्वीपकल्पीय (दक्षिण) भारतातील सर्वात लांब नदी असून तिला ''दक्षिण गंगा'' म्हणतात. संपूर्ण भारतातील सर्वात लांब नदी गंगा आहे.', 'Maharashtra State Board Class 10 Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5573b8b3bd589f158e8300eb56cbcc76773dd4d3df68e7aee66708d86d481980'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5573b8b3bd589f158e8300eb56cbcc76773dd4d3df68e7aee66708d86d481980' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '65e9f916ea95bbca61acf66b9e8da2d89a81ef3253e57884d2eb1e3b59556d7b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mountain-ranges'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '65e9f916ea95bbca61acf66b9e8da2d89a81ef3253e57884d2eb1e3b59556d7b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'सह्याद्री पर्वतासंदर्भात खालील विधाने तपासा:
(अ) महाराष्ट्रातील सर्वोच्च शिखर कळसूबाई हे अहिल्यानगर (अहमदनगर) जिल्ह्यात आहे.
(ब) सह्याद्री पर्वत हा नर्मदा व तापी नद्यांना वेगळे करतो.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही', 'एकही नाही', 'A', 'कळसूबाई शिखराची उंची 1,646 मीटर असून ते अकोले तालुक्यात (अहिल्यानगर) आहे. नर्मदा आणि तापी नद्यांना सातपुडा पर्वतरांग वेगळी करते, सह्याद्री नव्हे.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '65e9f916ea95bbca61acf66b9e8da2d89a81ef3253e57884d2eb1e3b59556d7b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '65e9f916ea95bbca61acf66b9e8da2d89a81ef3253e57884d2eb1e3b59556d7b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '036b696a35739465eede68db0518e74d8658f536fbf7f926a2ce2ad127e527ae', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'soil-climate'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '036b696a35739465eede68db0518e74d8658f536fbf7f926a2ce2ad127e527ae');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'काळ्या (रेगूर) मृदेसंदर्भात खालील विधाने विचारात घ्या:
(अ) ही मृदा बेसाल्ट या अग्निजन्य खडकापासून तयार होते.
(ब) या मृदेत ओलावा टिकवून ठेवण्याची क्षमता खूप कमी असते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'दख्खनच्या पठारावरील काळी (रेगूर) मृदा बेसाल्ट खडकाच्या अपक्षयातून तयार झाली आहे. तिला ओलावा टिकवून ठेवण्याची क्षमता अत्यंत उच्च असते व ती कापूस पिकासाठी आदर्श आहे.', 'NCERT Class 10 Geography - Resources & Development', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '036b696a35739465eede68db0518e74d8658f536fbf7f926a2ce2ad127e527ae'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '036b696a35739465eede68db0518e74d8658f536fbf7f926a2ce2ad127e527ae' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '66541055d9aff1de14a71abe264b1666a50028f2f163049c377166394263cb54', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'india-physical'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '66541055d9aff1de14a71abe264b1666a50028f2f163049c377166394263cb54');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने विचारात घ्या:
(अ) भारतातील कर्कवृत्त एकूण 8 राज्यांतून जाते.
(ब) कर्कवृत्त महाराष्ट्र राज्यातून जाते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'कर्कवृत्त (23°30'' उ.) गुजरात, राजस्थान, मध्य प्रदेश, छत्तीसगड, झारखंड, पश्चिम बंगाल, त्रिपुरा व मिझोरम या 8 राज्यांतून जाते. ते महाराष्ट्रातून जात नाही.', 'NCERT Class 9 Geography - India Size & Location', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '66541055d9aff1de14a71abe264b1666a50028f2f163049c377166394263cb54'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '66541055d9aff1de14a71abe264b1666a50028f2f163049c377166394263cb54' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '775cfe7afd82f733dbd1e64e8a84d68cb40042f0b99ea8ea0a91ae43436d6e1d', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'agriculture-minerals'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '775cfe7afd82f733dbd1e64e8a84d68cb40042f0b99ea8ea0a91ae43436d6e1d');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील खनिज संपत्तीबाबत खालील विधाने तपासा:
(अ) भंडारा व गोंदिया जिल्ह्यांत मॅंगनीज व लोहखनिजाचे साठे आढळतात.
(ब) महाराष्ट्रात सर्वाधिक दगडी कोळशाचे साठे कोकण भागात आढळतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'पूर्व विदर्भात (भंडारा, गोंदिया, नागपूर, चंद्रपूर, गडचिरोली) मॅंगनीज, लोहखनिज व कोळसा साठे केंद्रित आहेत. कोकणात प्रामुख्याने बॉक्साईट व जांभा दगड आढळतो.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '775cfe7afd82f733dbd1e64e8a84d68cb40042f0b99ea8ea0a91ae43436d6e1d'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '775cfe7afd82f733dbd1e64e8a84d68cb40042f0b99ea8ea0a91ae43436d6e1d' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'b790decf47d6a72beeb4c699fa612ec323974094eaa3dc089485d214e52bcb80', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b790decf47d6a72beeb4c699fa612ec323974094eaa3dc089485d214e52bcb80');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रातील पर्जन्यमानाबाबत खालील विधाने विचारात घ्या:
(अ) कोकण व सह्याद्रीच्या पश्चिम उतारावर मुसळधार पाऊस पडतो.
(ब) सह्याद्रीच्या पूर्वेकडील पर्जन्यछायेच्या प्रदेशात तुलनेने कमी पाऊस पडतो.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', 'नैऋत्य मान्सून वाऱ्यांना सह्याद्री अडवत असल्याने प्रतिरोध पर्जन्यामुळे कोकणात व घाटमाथ्यावर जास्त पाऊस पडतो, तर पूर्वेकडील भागात पर्जन्यछायेमुळे कमी पाऊस पडतो.', 'Maharashtra State Board Class 10 Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b790decf47d6a72beeb4c699fa612ec323974094eaa3dc089485d214e52bcb80'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b790decf47d6a72beeb4c699fa612ec323974094eaa3dc089485d214e52bcb80' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '53b8817cb0bf6c926670d36c82910b6e68150391f7a32b9372f64a5e71d4fa79', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'rivers-tributaries'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '53b8817cb0bf6c926670d36c82910b6e68150391f7a32b9372f64a5e71d4fa79');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'नदी व तिच्यावरील धरण यांच्या योग्य जोड्या जुळवा:
(अ) गोदावरी — (1) कोयना
(ब) कोयना — (2) जायकवाडी
(क) कृष्णा — (3) उजनी
(ड) भीमा — (4) धोम', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'जायकवाडी (नाथसागर) गोदावरीवर, कोयना धरण (शिवसागर) कोयनेवर, धोम धरण कृष्णेवर आणि उजनी धरण भीमा नदीवर बांधलेले आहे.', 'Maharashtra Irrigation & Geography Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '53b8817cb0bf6c926670d36c82910b6e68150391f7a32b9372f64a5e71d4fa79'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '53b8817cb0bf6c926670d36c82910b6e68150391f7a32b9372f64a5e71d4fa79' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '94d0a3de3cb6788ebb5280b6be979d88472db53fae7d64a42bc595519f79b6fb', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '94d0a3de3cb6788ebb5280b6be979d88472db53fae7d64a42bc595519f79b6fb');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'घाट व जोडणारी शहरे यांच्या योग्य जोड्या जुळवा:
(अ) थळ (कसारा) घाट — (1) पुणे – सातारा
(ब) बोरघाट — (2) मुंबई – नाशिक
(क) खंबाटकी घाट — (3) मुंबई – पुणे
(ड) आंबोली घाट — (4) कोल्हापूर – सावंतवाडी', 'अ-2, ब-3, क-1, ड-4', 'अ-3, ब-2, क-1, ड-4', 'अ-2, ब-1, क-3, ड-4', 'अ-4, ब-3, क-1, ड-2', 'A', 'थळ (कसारा) घाट मुंबई-नाशिक, बोरघाट मुंबई-पुणे, खंबाटकी घाट पुणे-सातारा आणि आंबोली घाट कोल्हापूर-सावंतवाडी यांना जोडतो.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '94d0a3de3cb6788ebb5280b6be979d88472db53fae7d64a42bc595519f79b6fb'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '94d0a3de3cb6788ebb5280b6be979d88472db53fae7d64a42bc595519f79b6fb' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'difficult', 'verified', 'published', 'c361307f5df9774a532ceeff1725959e501d866559188417821ca3604413a6e6', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c361307f5df9774a532ceeff1725959e501d866559188417821ca3604413a6e6');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'प्रमुख अभयारण्ये/राष्ट्रीय उद्याने व जिल्हे यांच्या जोड्या जुळवा:
(अ) ताडोबा-अंधारी — (1) सातारा/सांगली/कोल्हापूर/रत्नागिरी
(ब) मेळघाट — (2) चंद्रपूर
(क) पेंच — (3) अमरावती
(ड) सह्याद्री व्याघ्र प्रकल्प — (4) नागपूर', 'अ-2, ब-3, क-4, ड-1', 'अ-3, ब-2, क-4, ड-1', 'अ-2, ब-4, क-3, ड-1', 'अ-1, ब-3, क-4, ड-2', 'A', 'ताडोबा-अंधारी (चंद्रपूर), मेळघाट (अमरावती), पेंच (नागपूर) आणि सह्याद्री व्याघ्र प्रकल्प पश्चिम घाट (सातारा, सांगली, कोल्हापूर, रत्नागिरी) येथे आहेत.', 'Maharashtra Forest Department', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c361307f5df9774a532ceeff1725959e501d866559188417821ca3604413a6e6'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c361307f5df9774a532ceeff1725959e501d866559188417821ca3604413a6e6' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', 'd47b9c91ef363948cf4a5193ce7bb83b8e8aeb09095c2c34a8523b12eb4be0b5', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'agriculture-minerals'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd47b9c91ef363948cf4a5193ce7bb83b8e8aeb09095c2c34a8523b12eb4be0b5');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'कृषी उत्पादन व प्रसिद्ध जिल्हा यांच्या योग्य जोड्या जुळवा:
(अ) संत्री — (1) जळगाव
(ब) केळी — (2) नाशिक
(क) द्राक्षे — (3) नागपूर
(ड) हापूस आंबा — (4) रत्नागिरी', 'अ-3, ब-1, क-2, ड-4', 'अ-1, ब-3, क-2, ड-4', 'अ-3, ब-2, क-1, ड-4', 'अ-2, ब-1, क-3, ड-4', 'A', 'नागपूर संत्रीसाठी, जळगाव केळीसाठी, नाशिक द्राक्षांसाठी आणि रत्नागिरी हापूस आंब्यासाठी प्रसिद्ध आहेत.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd47b9c91ef363948cf4a5193ce7bb83b8e8aeb09095c2c34a8523b12eb4be0b5'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd47b9c91ef363948cf4a5193ce7bb83b8e8aeb09095c2c34a8523b12eb4be0b5' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', 'd85e2a917125992c053408b1e771d60e10a30c9362f13b73acf21314572329c0', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'rivers-tributaries'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd85e2a917125992c053408b1e771d60e10a30c9362f13b73acf21314572329c0');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणती नदी पूर्ववाहिनी (बंगालच्या उपसागराला मिळणारी) नाही?', 'गोदावरी', 'कृष्णा', 'कावेरी', 'तापी', 'D', 'गोदावरी, कृष्णा आणि कावेरी या पूर्ववाहिनी नद्या बंगालच्या उपसागराला मिळतात. तापी ही पश्चिमवाहिनी नदी असून ती अरबी समुद्राला मिळते.', 'NCERT Class 9 Geography - Drainage', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd85e2a917125992c053408b1e771d60e10a30c9362f13b73acf21314572329c0'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd85e2a917125992c053408b1e771d60e10a30c9362f13b73acf21314572329c0' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '43813ddd86f1e30512af54b9935c29d41bb27a50c308e35b0341d0953c9960dc', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'india-physical'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '43813ddd86f1e30512af54b9935c29d41bb27a50c308e35b0341d0953c9960dc');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्र राज्याच्या सीमेला लागून नसलेले राज्य ओळखा:', 'गोवा', 'तेलंगणा', 'मध्य प्रदेश', 'आंध्र प्रदेश', 'D', 'महाराष्ट्राच्या सीमेला गुजरात, मध्य प्रदेश, छत्तीसगड, तेलंगणा, कर्नाटक आणि गोवा ही 6 राज्ये व दादरा-नगर हवेली आणि दमण-दीव हा केंद्रशासित प्रदेश लागून आहेत. आंध्र प्रदेश लागून नाही.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '43813ddd86f1e30512af54b9935c29d41bb27a50c308e35b0341d0953c9960dc'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '43813ddd86f1e30512af54b9935c29d41bb27a50c308e35b0341d0953c9960dc' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '2154b207a3ec52ff67960c7667651ed45134c3f0c776947424c2d9599d847264', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'soil-climate'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2154b207a3ec52ff67960c7667651ed45134c3f0c776947424c2d9599d847264');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'कोकणातील एका शेतकऱ्याच्या शेतात जास्त पावसामुळे क्षारांचे निक्षालन (leaching) झालेली लाल-तपकिरी मृदा आहे. त्याला कोणत्या फळबागांसाठी ही जमीन सर्वात योग्य ठरेल?', 'कापूस व ज्वारी', 'आंबा व काजू', 'गहू व मोहरी', 'सफरचंद व केशर', 'B', 'कोकणात आढळणारी जांभी (लॅटराइट) मृदा जास्त पावसामुळे निक्षालन होऊन तयार होते. ती आंबा, काजू, नारळ व सुपारी यांसारख्या फळबागांसाठी उपयुक्त असते.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2154b207a3ec52ff67960c7667651ed45134c3f0c776947424c2d9599d847264'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2154b207a3ec52ff67960c7667651ed45134c3f0c776947424c2d9599d847264' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '9c83f2f16a312680f24cded8b7a45b5191a0cea99fc1223bd9f8914ccdeeb0f9', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'india-physical'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9c83f2f16a312680f24cded8b7a45b5191a0cea99fc1223bd9f8914ccdeeb0f9');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जर भारतीय प्रमाणवेळेच्या (82°30'' पू.) ठिकाणी दुपारचे 12 वाजले असतील, तर ग्रीनिच प्रमाणवेळेच्या (0°) ठिकाणी किती वाजले असतील?', 'सायंकाळी 5:30', 'सकाळी 6:30', 'सकाळी 5:30', 'रात्री 12:00', 'B', 'भारतीय प्रमाणवेळ (IST) ही ग्रीनिच प्रमाणवेळेपेक्षा (GMT) 5 तास 30 मिनिटे पुढे असते. म्हणून IST दुपारी 12:00 असताना GMT वर सकाळी 6:30 वाजलेले असतील (12:00 − 5:30 = 6:30).', 'NCERT Class 9 Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9c83f2f16a312680f24cded8b7a45b5191a0cea99fc1223bd9f8914ccdeeb0f9'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9c83f2f16a312680f24cded8b7a45b5191a0cea99fc1223bd9f8914ccdeeb0f9' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', 'b3df4518aec51fe22a0eac77b314a4e12cdccfada3651b6c30554bd70d1c1474', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b3df4518aec51fe22a0eac77b314a4e12cdccfada3651b6c30554bd70d1c1474');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पावसाळ्यातील पाणी जमिनीत मुरवण्यासाठी मराठवाड्यातील कमी पावसाच्या गावात खालीलपैकी कोणता उपाय सर्वात प्रभावी ठरेल?', 'जमिनीवरील सर्व झाडे तोडणे', 'समपातळी चर (CCT), बांधबंदिस्ती व शेततळे उभारणे', 'सर्व रस्ते सिमेंट काँक्रीटचे करणे', 'केवळ खोल बोअरवेलची संख्या वाढवणे', 'B', 'समपातळी चर, बांधबंदिस्ती व शेततळी यामुळे पावसाचे वाहणारे पाणी अडते व जमिनीत मुरते, ज्यामुळे भूजल पातळी वाढून दुष्काळाची तीव्रता कमी होते.', 'Maharashtra Soil & Water Conservation Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b3df4518aec51fe22a0eac77b314a4e12cdccfada3651b6c30554bd70d1c1474'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b3df4518aec51fe22a0eac77b314a4e12cdccfada3651b6c30554bd70d1c1474' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', 'c07ba605063453167c771575dd1503ba3248404ccc25977d16da13fc4f8a12dc', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'rivers-tributaries'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c07ba605063453167c771575dd1503ba3248404ccc25977d16da13fc4f8a12dc');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'नांदेड जिल्ह्यातून प्रवास करताना तुम्हाला महाराष्ट्रातील कोणत्या मोठ्या नदीचा प्रवाह आढळेल?', 'तापी', 'कृष्णा', 'गोदावरी', 'उल्हास', 'C', 'गोदावरी नदी नाशिक, अहिल्यानगर, छत्रपती संभाजीनगर, जालना, बीड, परभणी आणि नांदेड जिल्ह्यांतून वाहत तेलंगणा राज्यात प्रवेश करते.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c07ba605063453167c771575dd1503ba3248404ccc25977d16da13fc4f8a12dc'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c07ba605063453167c771575dd1503ba3248404ccc25977d16da13fc4f8a12dc' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'b5f71355ffd4ad6ceb4a1d3ad3f83b863d74242e869f524a3abe94995cc1c009', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b5f71355ffd4ad6ceb4a1d3ad3f83b863d74242e869f524a3abe94995cc1c009');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्र राज्यात एकूण किती प्रशासकीय विभाग आहेत?', '4', '5', '6', '7', 'C', 'महाराष्ट्रात कोकण, पुणे, नाशिक, छत्रपती संभाजीनगर, अमरावती आणि नागपूर असे एकूण 6 प्रशासकीय विभाग आहेत.', 'Maharashtra Government Official Portal', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b5f71355ffd4ad6ceb4a1d3ad3f83b863d74242e869f524a3abe94995cc1c009'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b5f71355ffd4ad6ceb4a1d3ad3f83b863d74242e869f524a3abe94995cc1c009' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '9237f1af2127d25cf39ecb064cd16fc6b117808ccb3649e08674017e1630781e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'india-physical'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '9237f1af2127d25cf39ecb064cd16fc6b117808ccb3649e08674017e1630781e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'क्षेत्रफळाच्या दृष्टीने भारतातील सर्वात मोठे राज्य कोणते?', 'महाराष्ट्र', 'मध्य प्रदेश', 'राजस्थान', 'उत्तर प्रदेश', 'C', 'क्षेत्रफळानुसार राजस्थान हे भारतातील सर्वात मोठे राज्य आहे, त्यानंतर मध्य प्रदेश व तिसऱ्या क्रमांकावर महाराष्ट्र येतो.', 'NCERT Class 9 Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '9237f1af2127d25cf39ecb064cd16fc6b117808ccb3649e08674017e1630781e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '9237f1af2127d25cf39ecb064cd16fc6b117808ccb3649e08674017e1630781e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '16b30b258d71142307e173074febc408b11191eaf41359104c156c5dfa84c588', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-geography'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '16b30b258d71142307e173074febc408b11191eaf41359104c156c5dfa84c588');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जगातील प्रसिद्ध खाऱ्या पाण्याचे उल्कापातजन्य ''लोणार सरोवर'' महाराष्ट्रातील कोणत्या जिल्ह्यात आहे?', 'वाशिम', 'बुलढाणा', 'अकोला', 'यवतमाळ', 'B', 'बुलढाणा जिल्ह्यातील लोणार सरोवर बेसाल्ट खडकात उल्कापातामुळे निर्माण झालेले जगप्रसिद्ध खारे व अल्कधर्मी सरोवर आहे.', 'Maharashtra State Board Geography', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '16b30b258d71142307e173074febc408b11191eaf41359104c156c5dfa84c588'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '16b30b258d71142307e173074febc408b11191eaf41359104c156c5dfa84c588' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '992f995545e8d02bdb39f5d2d54ea6e31fcfd1d77d1c499565b78f453216295b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'mountain-ranges'
WHERE s.slug = 'geography'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '992f995545e8d02bdb39f5d2d54ea6e31fcfd1d77d1c499565b78f453216295b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतातील सर्वात प्राचीन वलित (घडीचा) पर्वत कोणता?', 'हिमालय', 'अरवली', 'सातपुडा', 'सह्याद्री', 'B', 'राजस्थानमधून जाणाऱ्या अरवली पर्वतरांगा या भारतातील व जगातील सर्वात प्राचीन वलित पर्वतांपैकी आहेत.', 'NCERT Class 9 Geography - Physical Features', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '992f995545e8d02bdb39f5d2d54ea6e31fcfd1d77d1c499565b78f453216295b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '992f995545e8d02bdb39f5d2d54ea6e31fcfd1d77d1c499565b78f453216295b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'b0c321f11316bd8cb2e43d6f8c0dd74e02a051ac6f3b790d3d4c991b1189c854', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'shivaji-maharaj'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b0c321f11316bd8cb2e43d6f8c0dd74e02a051ac6f3b790d3d4c991b1189c854');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने विचारात घ्या:
(अ) छत्रपती शिवाजी महाराजांचा राज्याभिषेक 6 जून 1674 रोजी रायगड येथे झाला.
(ब) अष्टप्रधान मंडळात ''अमात्य'' हे पद परराष्ट्र व्यवहारासाठी होते.
वरीलपैकी कोणते विधान/विधाने बरोबर आहेत?', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', '(अ) आणि (ब) दोन्ही बरोबर', '(अ) आणि (ब) दोन्ही चूक', 'A', 'छत्रपती शिवाजी महाराजांचा राज्याभिषेक 6 जून 1674 रोजी रायगडावर झाला हे बरोबर आहे. अष्टप्रधान मंडळात ''अमात्य'' हे अर्थ व जमाखर्च पाहणारे मंत्री होते, तर परराष्ट्र व्यवहार ''सुमंत'' (डबीर) पाहत असत.', 'Maharashtra State Board Class 7 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b0c321f11316bd8cb2e43d6f8c0dd74e02a051ac6f3b790d3d4c991b1189c854'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b0c321f11316bd8cb2e43d6f8c0dd74e02a051ac6f3b790d3d4c991b1189c854' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'e7f9fbb5fd5d869749c679c4e08d6dd400d92b100736c4995c75bd3a5d870f5b', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'social-reformers'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'e7f9fbb5fd5d869749c679c4e08d6dd400d92b100736c4995c75bd3a5d870f5b');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने विचारात घ्या:
(अ) महात्मा जोतीराव फुले यांनी 1873 मध्ये सत्यशोधक समाजाची स्थापना केली.
(ब) त्यांनी ''गुलामगिरी'' हा ग्रंथ लिहून जातिव्यवस्थेवर टीका केली.
वरीलपैकी कोणते विधान/विधाने योग्य आहेत?', 'फक्त (अ)', 'फक्त (ब)', '(अ) आणि (ब) दोन्ही', 'वरीलपैकी एकही नाही', 'C', '24 सप्टेंबर 1873 रोजी महात्मा फुले यांनी पुण्यात सत्यशोधक समाजाची स्थापना केली. त्याच वर्षी त्यांनी ''गुलामगिरी'' हा प्रसिद्ध ग्रंथही प्रसिद्ध केला.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'e7f9fbb5fd5d869749c679c4e08d6dd400d92b100736c4995c75bd3a5d870f5b'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'e7f9fbb5fd5d869749c679c4e08d6dd400d92b100736c4995c75bd3a5d870f5b' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '790adbf9178862fffb73214fb3132081d52cabfd456dac5770b0885aa9367bdd', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'freedom-struggle'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '790adbf9178862fffb73214fb3132081d52cabfd456dac5770b0885aa9367bdd');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने तपासा:
(अ) भारतीय राष्ट्रीय काँग्रेसचे पहिले अधिवेशन 1885 मध्ये मुंबई येथे झाले.
(ब) या पहिल्या अधिवेशनाचे अध्यक्ष दादाभाई नौरोजी होते.
कोणते विधान बरोबर आहे?', 'फक्त (अ)', 'फक्त (ब)', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'काँग्रेसचे पहिले अधिवेशन डिसेंबर 1885 मध्ये मुंबईतील गोकुळदास तेजपाल संस्कृत महाविद्यालयात झाले, परंतु त्याचे अध्यक्ष व्योमेशचंद्र बॅनर्जी होते. दादाभाई नौरोजी हे दुसऱ्या (1886, कलकत्ता) अधिवेशनाचे अध्यक्ष होते.', 'NCERT Class 8 History / Modern India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '790adbf9178862fffb73214fb3132081d52cabfd456dac5770b0885aa9367bdd'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '790adbf9178862fffb73214fb3132081d52cabfd456dac5770b0885aa9367bdd' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '5edc2f5d422b147478b016f3078b5d0ff4496debee959fb1f5fff5d7e59b9d09', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-history'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5edc2f5d422b147478b016f3078b5d0ff4496debee959fb1f5fff5d7e59b9d09');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने विचारात घ्या:
(अ) संयुक्त महाराष्ट्र समितीची स्थापना 1956 मध्ये पुणे येथे झाली.
(ब) महाराष्ट्र राज्याची स्थापना 1 मे 1960 रोजी झाली.
कोणते विधान/विधाने अचूक आहेत?', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', '6 फेब्रुवारी 1956 रोजी पुणे येथे संयुक्त महाराष्ट्र समितीची स्थापना झाली. दीर्घ लढ्यानंतर 1 मे 1960 रोजी स्वतंत्र महाराष्ट्र राज्याची निर्मिती झाली.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5edc2f5d422b147478b016f3078b5d0ff4496debee959fb1f5fff5d7e59b9d09'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5edc2f5d422b147478b016f3078b5d0ff4496debee959fb1f5fff5d7e59b9d09' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'f52273e5b14ef6078038a8d16239ffc1fd5e1f6d590d6b7d88aaf3e5ee49ce53', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ancient-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f52273e5b14ef6078038a8d16239ffc1fd5e1f6d590d6b7d88aaf3e5ee49ce53');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालील विधाने विचारात घ्या:
(अ) सम्राट अशोकाने कलिंग युद्धानंतर बौद्ध धम्माचा स्वीकार केला.
(ब) अशोकाचे शिलालेख प्रामुख्याने प्राकृत भाषेत व ब्राह्मी लिपीत आढळतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', '(अ) आणि (ब) दोन्ही बरोबर', '(अ) आणि (ब) दोन्ही चूक', 'C', 'इ.स.पू. 261 मधील कलिंग युद्धातील जीवितहानी पाहून अशोकाने युद्धनीती सोडून बौद्ध धम्म स्वीकारला. त्याचे बहुतांश शिलालेख प्राकृत भाषेत व ब्राह्मी लिपीत कोरलेले आहेत.', 'NCERT Class 6 History - Our Pasts I', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f52273e5b14ef6078038a8d16239ffc1fd5e1f6d590d6b7d88aaf3e5ee49ce53'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f52273e5b14ef6078038a8d16239ffc1fd5e1f6d590d6b7d88aaf3e5ee49ce53' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'advanced', 'verified', 'published', '59637173714ba6b4fc48aea66c498df0d9c681db73f7d30a0dd8d3eda4cc34e4', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'modern-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '59637173714ba6b4fc48aea66c498df0d9c681db73f7d30a0dd8d3eda4cc34e4');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '1932 च्या पुणे करारासंदर्भात खालील विधाने विचारात घ्या:
(अ) हा करार महात्मा गांधी आणि डॉ. बाबासाहेब आंबेडकर यांच्यात येरवडा तुरुंगात झाला.
(ब) या कराराने स्वतंत्र मतदारसंघाऐवजी राखीव जागांची तरतूद मान्य केली.
अचूक पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', 'दोन्ही बरोबर', 'दोन्ही चूक', 'C', '24 सप्टेंबर 1932 रोजी पुण्यातील येरवडा कारागृहात गांधीजी आणि डॉ. बाबासाहेब आंबेडकर यांच्यात पुणे करार झाला. त्यात स्वतंत्र मतदारसंघ रद्द करून प्रांतीय व केंद्रीय विधिमंडळांत राखीव जागांची तरतूद वाढवण्यात आली.', 'NCERT Class 10 History - Nationalism in India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '59637173714ba6b4fc48aea66c498df0d9c681db73f7d30a0dd8d3eda4cc34e4'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '59637173714ba6b4fc48aea66c498df0d9c681db73f7d30a0dd8d3eda4cc34e4' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '329ca0f3f9010fa5ae26abd0c0e6482279a353dd883967ba4cbec52a233a5275', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'social-reformers'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '329ca0f3f9010fa5ae26abd0c0e6482279a353dd883967ba4cbec52a233a5275');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'योग्य जोड्या जुळवा:
(अ) आत्मीय सभा — (1) डॉ. आत्माराम पांडुरंग
(ब) प्रार्थना समाज — (2) राजा राममोहन रॉय
(क) आर्य समाज — (3) महात्मा जोतीराव फुले
(ड) सत्यशोधक समाज — (4) स्वामी दयानंद सरस्वती', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'आत्मीय सभा: राजा राममोहन रॉय (1815), प्रार्थना समाज: डॉ. आत्माराम पांडुरंग (1867), आर्य समाज: स्वामी दयानंद सरस्वती (1875), सत्यशोधक समाज: महात्मा फुले (1873).', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '329ca0f3f9010fa5ae26abd0c0e6482279a353dd883967ba4cbec52a233a5275'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '329ca0f3f9010fa5ae26abd0c0e6482279a353dd883967ba4cbec52a233a5275' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '4c33c244ea1c624a10fd4540b1dcc56148d51d37f7747b761480e06e37e74630', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'freedom-struggle'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '4c33c244ea1c624a10fd4540b1dcc56148d51d37f7747b761480e06e37e74630');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'ऐतिहासिक घटना व वर्षे यांच्या योग्य जोड्या जुळवा:
(अ) असहकार आंदोलन — (1) 1942
(ब) सविनय कायदेभंग — (2) 1919
(क) जालियनवाला बाग हत्याकांड — (3) 1930
(ड) भारत छोडो आंदोलन — (4) 1920', 'अ-4, ब-3, क-2, ड-1', 'अ-3, ब-4, क-2, ड-1', 'अ-4, ब-2, क-3, ड-1', 'अ-2, ब-3, क-4, ड-1', 'A', 'जालियनवाला बाग हत्याकांड 1919, असहकार आंदोलन 1920, सविनय कायदेभंग (दांडी यात्रा) 1930, आणि भारत छोडो आंदोलन ऑगस्ट 1942 मध्ये झाले.', 'NCERT Class 10 History - Nationalism in India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '4c33c244ea1c624a10fd4540b1dcc56148d51d37f7747b761480e06e37e74630'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '4c33c244ea1c624a10fd4540b1dcc56148d51d37f7747b761480e06e37e74630' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'difficult', 'verified', 'published', '3bbfce5b83b66059078b804e90b73ad1f12894599efc9a43b55ba503432067fa', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'historical-events'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '3bbfce5b83b66059078b804e90b73ad1f12894599efc9a43b55ba503432067fa');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वृत्तपत्रे व संपादक यांच्या योग्य जोड्या जुळवा:
(अ) केसरी — (1) डॉ. बाबासाहेब आंबेडकर
(ब) दर्पण — (2) लोकमान्य बाळ गंगाधर टिळक
(क) मूकनायक — (3) गोपाळ गणेश आगरकर
(ड) सुधारक — (4) बाळशास्त्री जांभेकर', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-4, क-3, ड-1', 'अ-3, ब-1, क-4, ड-2', 'A', 'केसरी: लोकमान्य टिळक, दर्पण (मराठीतील पहिले वृत्तपत्र, 1832): बाळशास्त्री जांभेकर, मूकनायक (1920): डॉ. बाबासाहेब आंबेडकर, सुधारक: गोपाळ गणेश आगरकर.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '3bbfce5b83b66059078b804e90b73ad1f12894599efc9a43b55ba503432067fa'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '3bbfce5b83b66059078b804e90b73ad1f12894599efc9a43b55ba503432067fa' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '24da6d6bd844c16b848cda831727dd4308ec47683ed1db90def67de0c2a7e6de', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'medieval-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '24da6d6bd844c16b848cda831727dd4308ec47683ed1db90def67de0c2a7e6de');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मध्ययुगीन युद्धे व वर्षे यांच्या योग्य जोड्या जुळवा:
(अ) पानिपतचे पहिले युद्ध — (1) 1761
(ब) पानिपतचे दुसरे युद्ध — (2) 1526
(क) पानिपतचे तिसरे युद्ध — (3) 1556
(ड) हल्दीघाटीचे युद्ध — (4) 1576', 'अ-2, ब-3, क-1, ड-4', 'अ-3, ब-2, क-1, ड-4', 'अ-2, ब-1, क-3, ड-4', 'अ-2, ब-3, क-4, ड-1', 'A', 'पानिपतची तिन्ही युद्धे अनुक्रमे 1526 (बाबर वि. इब्राहिम लोदी), 1556 (अकबर वि. हेमू), व 1761 (मराठे वि. अहमदशहा अब्दाली) मध्ये झाली. हल्दीघाटीचे युद्ध 1576 मध्ये झाले.', 'NCERT Class 7 History - Our Pasts II', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '24da6d6bd844c16b848cda831727dd4308ec47683ed1db90def67de0c2a7e6de'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '24da6d6bd844c16b848cda831727dd4308ec47683ed1db90def67de0c2a7e6de' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '505172e5aaf3f4a152f765a5c7007f65ce5dc4a3a33f6b02309f1d010b9a66e6', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'historical-events'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '505172e5aaf3f4a152f765a5c7007f65ce5dc4a3a33f6b02309f1d010b9a66e6');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणते ठिकाण 1857 च्या उठावाचे प्रमुख केंद्र नव्हते?', 'झाशी', 'कानपूर', 'लखनऊ', 'पुदुच्चेरी (पाँडिचेरी)', 'D', 'झाशी, कानपूर आणि लखनऊ ही 1857 च्या उठावाची प्रमुख केंद्रे होती. पुदुच्चेरी हे फ्रेंचांच्या ताब्यातील ठिकाण होते आणि ते 1857 च्या उठावाचे केंद्र नव्हते.', 'NCERT Class 8 History', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '505172e5aaf3f4a152f765a5c7007f65ce5dc4a3a33f6b02309f1d010b9a66e6'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '505172e5aaf3f4a152f765a5c7007f65ce5dc4a3a33f6b02309f1d010b9a66e6' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', 'a62ee9ac17a382d01150b2f87afb0355b5374e9c900d5ef3a8ffe10849f92883', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'social-reformers'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a62ee9ac17a382d01150b2f87afb0355b5374e9c900d5ef3a8ffe10849f92883');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणती जोडी चुकीची (विसंगत) आहे?', 'महर्षी धोंडो केशव कर्वे — SNDT महिला विद्यापीठ', 'छत्रपती शाहू महाराज — कोल्हापूर संस्थान आरक्षण धोरण', 'कर्मवीर भाऊराव पाटील — रयत शिक्षण संस्था', 'विठ्ठल रामजी शिंदे — डेक्कन एज्युकेशन सोसायटीचे संस्थापक', 'D', 'महर्षी विठ्ठल रामजी शिंदे यांनी ''डिप्रेस्ड क्लासेस मिशन''ची (1906) स्थापना केली. डेक्कन एज्युकेशन सोसायटीची स्थापना 1884 मध्ये टिळक, आगरकर, चिपळूणकर व सहकाऱ्यांनी केली.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a62ee9ac17a382d01150b2f87afb0355b5374e9c900d5ef3a8ffe10849f92883'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a62ee9ac17a382d01150b2f87afb0355b5374e9c900d5ef3a8ffe10849f92883' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '424034a05b954b7e74592453bd0a90b2c0a934f4c937f79047a5dec481d1ca70', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'freedom-struggle'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '424034a05b954b7e74592453bd0a90b2c0a934f4c937f79047a5dec481d1ca70');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'एखादा संशोधक 1930 च्या मिठाच्या सत्याग्रहाचा अभ्यास करत आहे. महात्मा गांधींनी दांडी यात्रा कोणत्या उद्देशाने निवडली?', 'परकीय वस्त्रांची आयात वाढवण्यासाठी', 'मीठ ही सर्वसामान्य जनतेची मूलभूत गरज असल्याने त्यावरील अन्यायकारक कर रद्द करण्यासाठी', 'ब्रिटिश संसदेची स्थापना भारतात करण्यासाठी', 'रौलट कायद्याचा पुरस्कार करण्यासाठी', 'B', 'मीठ ही गरीब-श्रीमंत सर्वांची दैनंदिन गरज होती. त्यामुळे मिठावरील सरकारी मक्तेदारी व कराविरुद्ध उभारलेल्या चळवळीत संपूर्ण देशातील जनतेला एकजूट करणे गांधीजींना शक्य झाले.', 'NCERT Class 10 History - Nationalism in India', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '424034a05b954b7e74592453bd0a90b2c0a934f4c937f79047a5dec481d1ca70'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '424034a05b954b7e74592453bd0a90b2c0a934f4c937f79047a5dec481d1ca70' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '97f2adc36cd4fd4e0fba7875ecd485370c324a18358bcb01162dd086d921eed7', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'shivaji-maharaj'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '97f2adc36cd4fd4e0fba7875ecd485370c324a18358bcb01162dd086d921eed7');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'छत्रपती शिवाजी महाराजांनी पश्चिम किनारपट्टीवर बळकट आरमार उभारण्याचे प्रमुख धोरणात्मक कारण कोणते होते?', 'व्यापारावरील केवळ महसूल माफ करणे', 'सिद्दी, पोर्तुगीज व इंग्रज यांच्या सागरी आक्रमणांपासून स्वराज्याचे संरक्षण करणे', 'उत्तर भारतात मोहीम आखणे', 'केवळ मत्स्यव्यवसायाला प्रोत्साहन देणे', 'B', 'कोकण किनारपट्टीवर सिद्दी, पोर्तुगीज व इंग्रज यांचे सागरी वर्चस्व होते. सागरी सीमेचे रक्षण करण्यासाठी व स्वराज्याची सार्वभौमता जपण्यासाठी शिवाजी महाराजांनी सिंधुदुर्ग, विजयदुर्ग यांसारखे जलदुर्ग व आरमार उभारले.', 'Maharashtra State Board Class 7 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '97f2adc36cd4fd4e0fba7875ecd485370c324a18358bcb01162dd086d921eed7'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '97f2adc36cd4fd4e0fba7875ecd485370c324a18358bcb01162dd086d921eed7' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', '7e68af67b92d02588d7bcbb308b4d754b3296652c428c1af3970a4fbef3649a6', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ancient-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7e68af67b92d02588d7bcbb308b4d754b3296652c428c1af3970a4fbef3649a6');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'हडप्पा संस्कृतीतील नगररचनेचा अभ्यास करताना पक्क्या विटांची घरे, झाकलेली गटारे आणि स्नानगृहे आढळतात. यावरून कोणता निष्कर्ष सर्वाधिक योग्य ठरतो?', 'तेथे केवळ भटक्या लोकांची वस्ती होती', 'तेथे प्रगत नागरी नियोजन व सार्वजनिक स्वच्छतेची जाणीव होती', 'त्यांना कोणतीही बांधकाम कला माहीत नव्हती', 'त्यांचे सर्व व्यवहार केवळ जंगलात होत असत', 'B', 'सिंधू (हडप्पा) संस्कृतीतील काटकोनी रस्ते, पक्क्या विटा, भूमिगत गटार व्यवस्था आणि महास्नानगृह ही त्यांच्या उच्च नागरी नियोजन आणि आरोग्य-स्वच्छता व्यवस्थेची साक्ष देतात.', 'NCERT Class 6 History - Our Pasts I', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7e68af67b92d02588d7bcbb308b4d754b3296652c428c1af3970a4fbef3649a6'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7e68af67b92d02588d7bcbb308b4d754b3296652c428c1af3970a4fbef3649a6' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '8668745080be6b5f09de95ddce58c2bd921709c66f161eac78a4b5025c61709c', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'maharashtra-history'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8668745080be6b5f09de95ddce58c2bd921709c66f161eac78a4b5025c61709c');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, '1942 च्या काळात सातारा येथे क्रांतिसिंह नाना पाटील यांनी ''प्रतिसरकार'' स्थापन केले. या उपक्रमाचे मुख्य वैशिष्ट्य कोणते होते?', 'ब्रिटिश अधिकाऱ्यांच्या मदतीने करवसुली करणे', 'पर्यायी न्यायव्यवस्था (तुफान सेना व लोकन्यायालये) चालवून ब्रिटिश सत्तेला समांतर आव्हान देणे', 'ब्रिटिश सैन्यात भरती मोहीम राबवणे', 'काँग्रेसच्या सर्व बैठकांवर बंदी घालणे', 'B', 'साताऱ्याच्या प्रतिसरकारने गावपातळीवर न्यायदान, गुन्हेगारांना शिक्षा, सावकारशाहीवर नियंत्रण आणि ब्रिटिश सत्तेविरोधात लढा अशी समांतर शासनव्यवस्था चालवली.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8668745080be6b5f09de95ddce58c2bd921709c66f161eac78a4b5025c61709c'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8668745080be6b5f09de95ddce58c2bd921709c66f161eac78a4b5025c61709c' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '56179ac8c19b57d41cebfb933c5b9f37b0d097eb323ff971a302b256e1ac21b0', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'social-reformers'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '56179ac8c19b57d41cebfb933c5b9f37b0d097eb323ff971a302b256e1ac21b0');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'महाराष्ट्रात मुलींसाठी पहिली शाळा 1848 मध्ये पुणे येथे कोणी सुरू केली?', 'महात्मा जोतीराव फुले व सावित्रीबाई फुले', 'न्यायमूर्ती महादेव गोविंद रानडे', 'गोपाळ कृष्ण गोखले', 'विनायक दामोदर सावरकर', 'A', '1848 मध्ये पुण्यातील भिडे वाड्यात महात्मा जोतीराव फुले आणि क्रांतीज्योती सावित्रीबाई फुले यांनी मुलींची पहिली शाळा सुरू केली.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '56179ac8c19b57d41cebfb933c5b9f37b0d097eb323ff971a302b256e1ac21b0'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '56179ac8c19b57d41cebfb933c5b9f37b0d097eb323ff971a302b256e1ac21b0' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', '4fdc0c2683b8cb1e219bbd0f7a868bbd1cd4c4f6bd4fbe7c7e6d7b4917d1dc64', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'modern-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '4fdc0c2683b8cb1e219bbd0f7a868bbd1cd4c4f6bd4fbe7c7e6d7b4917d1dc64');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भारतीय स्वातंत्र्यलढ्यादरम्यान ''आझाद हिंद सेनेचे'' नेतृत्व खालीलपैकी कोणी स्वीकारले?', 'सरदार वल्लभभाई पटेल', 'नेताजी सुभाषचंद्र बोस', 'मौलाना आझाद', 'लाला लजपतराय', 'B', 'रासबिहारी बोस यांनी आझाद हिंद सेनेची सूत्रे 1943 मध्ये नेताजी सुभाषचंद्र बोस यांच्याकडे सुपूर्द केली. नेताजींनी ''चलो दिल्ली'' ही घोषणा दिली.', 'Maharashtra State Board Class 8 History Textbook', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '4fdc0c2683b8cb1e219bbd0f7a868bbd1cd4c4f6bd4fbe7c7e6d7b4917d1dc64'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '4fdc0c2683b8cb1e219bbd0f7a868bbd1cd4c4f6bd4fbe7c7e6d7b4917d1dc64' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'f562e4c367baa6a51be325c150895c606a6dba4926c1c30c312d67a70e567eb6', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'medieval-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f562e4c367baa6a51be325c150895c606a6dba4926c1c30c312d67a70e567eb6');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मोगल साम्राज्याचा संस्थापक कोण होता?', 'अकबर', 'हुमायून', 'बाबर', 'जहांगीर', 'C', '1526 च्या पानिपतच्या पहिल्या युद्धात इब्राहिम लोदीचा पराभव करून झहीरुद्दीन मोहम्मद बाबर याने भारतात मोगल साम्राज्याची स्थापना केली.', 'NCERT Class 7 History - Our Pasts II', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f562e4c367baa6a51be325c150895c606a6dba4926c1c30c312d67a70e567eb6'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f562e4c367baa6a51be325c150895c606a6dba4926c1c30c312d67a70e567eb6' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', 'fc09f4f1c13b8a7e0a324692bd8be025602391441e5063a9a1c25022f8373b72', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'ancient-india'
WHERE s.slug = 'history'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fc09f4f1c13b8a7e0a324692bd8be025602391441e5063a9a1c25022f8373b72');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'छत्रपती संभाजी महाराजांनी संस्कृत भाषेत लिहिलेला प्रसिद्ध ग्रंथ कोणता?', 'बुधभूषण', 'ज्ञानेश्वरी', 'तुकाराम गाथा', 'विवेकसिंधू', 'A', 'धर्मवीर छत्रपती संभाजी महाराज हे महान साहित्यिक व विद्वान होते. त्यांनी ''बुधभूषण'' हा राजनीतिशास्त्रावरील संस्कृत ग्रंथ लिहिला.', 'Maharashtra State Board History Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fc09f4f1c13b8a7e0a324692bd8be025602391441e5063a9a1c25022f8373b72'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fc09f4f1c13b8a7e0a324692bd8be025602391441e5063a9a1c25022f8373b72' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '489eb8fe3f60ba1113ccdbdcee9f056132d315aa3fa47d793afc2312758fd7da', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '489eb8fe3f60ba1113ccdbdcee9f056132d315aa3fa47d793afc2312758fd7da');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'प्रकाशाबाबत खालील विधाने विचारात घ्या:
(अ) निर्वातात प्रकाशाचा वेग सुमारे 3 × 10^8 मी/सेकंद असतो.
(ब) ध्वनी लहरी निर्वातातून प्रवास करू शकतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'प्रकाश विद्युतचुंबकीय लहरी असल्याने निर्वातात प्रवास करतो. ध्वनी लहरी यांत्रिक (अनुतरंग) असल्याने त्यांना माध्यमाची गरज असते; त्या निर्वातात प्रवास करू शकत नाहीत.', 'NCERT Class 9 & 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '489eb8fe3f60ba1113ccdbdcee9f056132d315aa3fa47d793afc2312758fd7da'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '489eb8fe3f60ba1113ccdbdcee9f056132d315aa3fa47d793afc2312758fd7da' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', 'cad81021d69ce85191c0e8a90464fb4e45c1ead7ce870fbe510dc15619c0771a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'cad81021d69ce85191c0e8a90464fb4e45c1ead7ce870fbe510dc15619c0771a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'pH मापनश्रेणीबाबत खालील विधाने तपासा:
(अ) शुद्ध पाण्याचा pH 7 असतो.
(ब) pH मूल्य 7 पेक्षा कमी असल्यास द्रावण आम्लारी (अल्कधर्मी) असते.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'pH 7 उदासीन, pH < 7 आम्लधर्मी (acidic) आणि pH > 7 आम्लारीधर्मी (basic/alkaline) असतो.', 'NCERT Class 10 Science - Acids, Bases and Salts', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'cad81021d69ce85191c0e8a90464fb4e45c1ead7ce870fbe510dc15619c0771a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'cad81021d69ce85191c0e8a90464fb4e45c1ead7ce870fbe510dc15619c0771a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '0f72c38d9a790297c654a568128cec6b9776cb36c6ffd42bba69038ede0a4b07', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'human-body'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0f72c38d9a790297c654a568128cec6b9776cb36c6ffd42bba69038ede0a4b07');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मानवी रक्ताभिसरणाबाबत खालील विधाने विचारात घ्या:
(अ) रक्तगट ''O'' हा सर्वदात्याचा (Universal Donor) रक्तगट मानला जातो.
(ब) मानवी हृदयात एकूण तीन कप्पे असतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'O निगेटिव्ह रक्तगट सर्वदाता मानला जातो. मानवी हृदयात एकूण चार कप्पे (दोन अलिंदे व दोन निलये) असतात.', 'NCERT Class 10 Science - Life Processes', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0f72c38d9a790297c654a568128cec6b9776cb36c6ffd42bba69038ede0a4b07'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0f72c38d9a790297c654a568128cec6b9776cb36c6ffd42bba69038ede0a4b07' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '0573e08a876458fcdaee4dde09277637a1f5ef41a1cfab3c2fdded18ccf09378', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'environment'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '0573e08a876458fcdaee4dde09277637a1f5ef41a1cfab3c2fdded18ccf09378');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'ओझोन थराबाबत खालील विधाने विचारात घ्या:
(अ) ओझोन थर प्रामुख्याने स्थितांबरात (Stratosphere) आढळतो.
(ब) तो सूर्याच्या घातक अतिनील (UV) किरणांपासून पृथ्वीवरील सजीवांचे रक्षण करतो.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', 'स्थितांबरातील ओझोन (O3) थर घातक UV किरणे शोषून घेतो. मॉन्ट्रियल करार (1987) हा ओझोन-विनाशक पदार्थांचे नियंत्रण करण्यासाठी झाला.', 'NCERT Class 10 Science - Our Environment', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '0573e08a876458fcdaee4dde09277637a1f5ef41a1cfab3c2fdded18ccf09378'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '0573e08a876458fcdaee4dde09277637a1f5ef41a1cfab3c2fdded18ccf09378' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '232fabe83ebf9405e4cc4056749d861a37cb1fdbdfa4eae801f5e9575594c364', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'biology'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '232fabe83ebf9405e4cc4056749d861a37cb1fdbdfa4eae801f5e9575594c364');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वनस्पतींतील प्रकाशसंश्लेषणाबाबत खालील विधाने विचारात घ्या:
(अ) प्रकाशसंश्लेषण प्रक्रियेत हरितद्रव्याच्या मदतीने ग्लुकोज व ऑक्सिजन तयार होतो.
(ब) या प्रक्रियेत वनस्पती कार्बन डायऑक्साईड बाहेर सोडतात.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'प्रकाशसंश्लेषणात वनस्पती सूर्यप्रकाश, पाणी व कार्बन डायऑक्साईड वापरून अन्न (ग्लुकोज) तयार करतात आणि ऑक्सिजन बाहेर सोडतात.', 'NCERT Class 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '232fabe83ebf9405e4cc4056749d861a37cb1fdbdfa4eae801f5e9575594c364'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '232fabe83ebf9405e4cc4056749d861a37cb1fdbdfa4eae801f5e9575594c364' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'difficult', 'verified', 'published', '32be140836a4c39f0a40964790ad8040ce86743aff68833ec24496c1fe5bffa8', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '32be140836a4c39f0a40964790ad8040ce86743aff68833ec24496c1fe5bffa8');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'ओहमच्या नियमाबाबत खालील विधाने तपासा:
(अ) स्थिर तापमानाला वाहकातून वाहणारी विद्युतधारा ही दोन टोकांमधील विभवांतराशी समप्रमाणात असते.
(ब) विद्युतरोधाचे SI एकक ''वॅट'' आहे.
योग्य पर्याय निवडा:', 'फक्त (अ) बरोबर', 'फक्त (ब) बरोबर', 'दोन्ही बरोबर', 'दोन्ही चूक', 'A', 'V = I × R हा ओहमचा नियम आहे. विद्युतरोधाचे SI एकक ''ओहम (Ω)'' असते; ''वॅट'' हे विद्युत शक्तीचे एकक आहे.', 'NCERT Class 10 Science - Electricity', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '32be140836a4c39f0a40964790ad8040ce86743aff68833ec24496c1fe5bffa8'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '32be140836a4c39f0a40964790ad8040ce86743aff68833ec24496c1fe5bffa8' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'moderate', 'verified', 'published', '6f97f474347eaeff0c652586f64ff422fbd02085bca27a2bd4eb80052534c37a', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '6f97f474347eaeff0c652586f64ff422fbd02085bca27a2bd4eb80052534c37a');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'धातू आणि अधातूबाबत खालील विधाने विचारात घ्या:
(अ) पारा हा सामान्य तापमानाला द्रवरूपात असणारा एकमेव धातू आहे.
(ब) ब्रोमीन हा सामान्य तापमानाला द्रवरूपात असणारा अधातू आहे.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', 'पारा (Hg) हा द्रवरूप धातू आणि ब्रोमीन (Br) हा सामान्य तापमानाला द्रवरूप असणारा अधातू आहे.', 'NCERT Class 10 Science - Metals and Non-metals', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '6f97f474347eaeff0c652586f64ff422fbd02085bca27a2bd4eb80052534c37a'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '6f97f474347eaeff0c652586f64ff422fbd02085bca27a2bd4eb80052534c37a' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'statement_based', 'easy', 'verified', 'published', '5b76fd7a36aee9c06076d3e0c6bdc08083f696606fabf8cd6d19a2ed30fa50cd', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'daily-science'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '5b76fd7a36aee9c06076d3e0c6bdc08083f696606fabf8cd6d19a2ed30fa50cd');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जीवनसत्त्वांबाबत खालील विधाने विचारात घ्या:
(अ) जीवनसत्त्व B आणि C पाण्यात विरघळणारी आहेत.
(ब) जीवनसत्त्व A, D, E आणि K स्निग्ध पदार्थांत (मेदात) विरघळणारी आहेत.
योग्य पर्याय निवडा:', 'फक्त (अ)', 'फक्त (ब)', '(अ) व (ब) दोन्ही बरोबर', '(अ) व (ब) दोन्ही चूक', 'C', 'जीवनसत्त्व B-समूह व C पाण्यात विद्राव्य आहेत, तर A, D, E व K ही मेदात विद्राव्य जीवनसत्त्वे आहेत.', 'Maharashtra State Board Class 8 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '5b76fd7a36aee9c06076d3e0c6bdc08083f696606fabf8cd6d19a2ed30fa50cd'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '5b76fd7a36aee9c06076d3e0c6bdc08083f696606fabf8cd6d19a2ed30fa50cd' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '959cf8e07b587bc7fe9c93a85eaac6942f9e4321f8acd8da1b926fb0abadaeb5', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'human-body'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '959cf8e07b587bc7fe9c93a85eaac6942f9e4321f8acd8da1b926fb0abadaeb5');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'जीवनसत्त्वे व त्यांच्या कमतरतेमुळे होणारे रोग यांच्या जोड्या जुळवा:
(अ) जीवनसत्त्व A — (1) स्कर्व्ही
(ब) जीवनसत्त्व B1 — (2) रातांधळेपणा
(क) जीवनसत्त्व C — (3) मुडदूस (Rickets)
(ड) जीवनसत्त्व D — (4) बेरी-बेरी', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-3, ब-4, क-1, ड-2', 'A', 'A: रातांधळेपणा, B1: बेरी-बेरी, C: स्कर्व्ही, D: मुडदूस (हाडांची कमजोरी).', 'NCERT Class 6 Science - Components of Food', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '959cf8e07b587bc7fe9c93a85eaac6942f9e4321f8acd8da1b926fb0abadaeb5'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '959cf8e07b587bc7fe9c93a85eaac6942f9e4321f8acd8da1b926fb0abadaeb5' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', 'a0fb19ae1dab660645dad82a5023f5d27d1fbea271f5272087f88407403e4353', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'a0fb19ae1dab660645dad82a5023f5d27d1fbea271f5272087f88407403e4353');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भौतिक राशी व SI एकके यांच्या योग्य जोड्या जुळवा:
(अ) बल — (1) वॅट
(ब) कार्य/ऊर्जा — (2) न्यूटन
(क) शक्ती — (3) पास्कल
(ड) दाब — (4) ज्युल', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-4, क-2, ड-3', 'A', 'बल: न्यूटन (N), कार्य/ऊर्जा: ज्युल (J), शक्ती: वॅट (W), दाब: पास्कल (Pa).', 'NCERT Class 9 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'a0fb19ae1dab660645dad82a5023f5d27d1fbea271f5272087f88407403e4353'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'a0fb19ae1dab660645dad82a5023f5d27d1fbea271f5272087f88407403e4353' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'moderate', 'verified', 'published', '500f2efe60ddb27e1af73affcd92d4e95c883105f05760491769c7812fefb244', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '500f2efe60ddb27e1af73affcd92d4e95c883105f05760491769c7812fefb244');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'रासायनिक संयुगे व सामान्य नावे यांच्या जोड्या जुळवा:
(अ) खाण्याचा सोडा — (1) NaCl
(ब) धुण्याचा सोडा — (2) NaHCO3
(क) मीठ — (3) CaOCl2
(ड) विरंजक चूर्ण — (4) Na2CO3·10H2O', 'अ-2, ब-4, क-1, ड-3', 'अ-4, ब-2, क-1, ड-3', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-4, क-3, ड-2', 'A', 'खाण्याचा सोडा: सोडियम बायकार्बोनेट (NaHCO3), धुण्याचा सोडा: सोडियम कार्बोनेट डेकाहायड्रेट (Na2CO3·10H2O), मीठ: सोडियम क्लोराईड (NaCl), विरंजक चूर्ण: CaOCl2.', 'NCERT Class 10 Science - Acids, Bases and Salts', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '500f2efe60ddb27e1af73affcd92d4e95c883105f05760491769c7812fefb244'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '500f2efe60ddb27e1af73affcd92d4e95c883105f05760491769c7812fefb244' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'match_following', 'easy', 'verified', 'published', 'd3722ed735ee4eddfbd8706ded72155acb9c65fbec120bd246d0f8a7beabbf20', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'inventions'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'd3722ed735ee4eddfbd8706ded72155acb9c65fbec120bd246d0f8a7beabbf20');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वैज्ञानिक व त्यांचे शोध यांच्या योग्य जोड्या जुळवा:
(अ) आयझॅक न्यूटन — (1) पेनिसिलिन
(ब) अलेक्झांडर फ्लेमिंग — (2) गुरुत्वाकर्षणाचा नियम
(क) लुई पाश्चर — (3) रेडियम
(ड) मेरी क्युरी — (4) पाश्चरायझेशन', 'अ-2, ब-1, क-4, ड-3', 'अ-1, ब-2, क-4, ड-3', 'अ-2, ब-4, क-1, ड-3', 'अ-3, ब-1, क-4, ड-2', 'A', 'न्यूटन: गुरुत्वाकर्षण, फ्लेमिंग: पेनिसिलिन (1928), लुई पाश्चर: पाश्चरायझेशन व रेबीज लस, मेरी क्युरी: रेडियम व पोलोनियम.', 'General Science Standard Reference', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'd3722ed735ee4eddfbd8706ded72155acb9c65fbec120bd246d0f8a7beabbf20'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'd3722ed735ee4eddfbd8706ded72155acb9c65fbec120bd246d0f8a7beabbf20' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '3fe6418ea1db5fd6a37f3a655e7767d8d3861b2e7c84b360cf412827b2a51c71', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'environment'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '3fe6418ea1db5fd6a37f3a655e7767d8d3861b2e7c84b360cf412827b2a51c71');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता ऊर्जा स्रोत अपारंपरिक (नूतनीकरणक्षम) नाही?', 'सौर ऊर्जा', 'पवन ऊर्जा', 'जलविद्युत ऊर्जा', 'दगडी कोळसा', 'D', 'सौर, पवन व जलविद्युत ही नूतनीकरणक्षम ऊर्जा संसाधने आहेत. दगडी कोळसा हा अनूतनीकरणक्षम (जीवाश्म) ऊर्जा स्रोत आहे.', 'NCERT Class 10 Science - Sources of Energy', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '3fe6418ea1db5fd6a37f3a655e7767d8d3861b2e7c84b360cf412827b2a51c71'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '3fe6418ea1db5fd6a37f3a655e7767d8d3861b2e7c84b360cf412827b2a51c71' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '2a3f2cec2305b562f4579f86fd006559d167347cc9c82c2c74c8440183ef7a36', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'biology'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '2a3f2cec2305b562f4579f86fd006559d167347cc9c82c2c74c8440183ef7a36');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता रोग विषाणूमुळे (Virus) होत नाही?', 'पोलिओ', 'रेबीज', 'गोवर', 'क्षयरोग (TB)', 'D', 'क्षयरोग (Tuberculosis) हा ''मायकोबॅक्टेरियम ट्यूबरक्युलोसिस'' या जिवाणूमुळे (Bacteria) होतो. पोलिओ, रेबीज व गोवर हे विषाणूजन्य रोग आहेत.', 'NCERT Class 9 Science - Why Do We Fall Ill', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '2a3f2cec2305b562f4579f86fd006559d167347cc9c82c2c74c8440183ef7a36'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '2a3f2cec2305b562f4579f86fd006559d167347cc9c82c2c74c8440183ef7a36' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'easy', 'verified', 'published', '7771f7316779f7e48ca8d727d4ad30726879dc94eeceed59f7d107385af8eaa2', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7771f7316779f7e48ca8d727d4ad30726879dc94eeceed59f7d107385af8eaa2');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणता वायू हरितगृह वायू (Greenhouse Gas) नाही?', 'कार्बन डायऑक्साईड (CO2)', 'मिथेन (CH4)', 'नायट्रस ऑक्साईड (N2O)', 'नायट्रोजन (N2)', 'D', 'CO2, मिथेन, नायट्रस ऑक्साईड व पाण्याची वाफ हे हरितगृह वायू आहेत. नायट्रोजन (सुमारे 78%) हा प्रमुख वातावरणीय वायू असून हरितगृह वायू नाही.', 'NCERT Environment & Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7771f7316779f7e48ca8d727d4ad30726879dc94eeceed59f7d107385af8eaa2'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7771f7316779f7e48ca8d727d4ad30726879dc94eeceed59f7d107385af8eaa2' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'odd_one_out', 'moderate', 'verified', 'published', '7a8c9eae66073c9c65725088eaefb5fcd2ec91b5aebcb4591e22f2ca026b62fb', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'human-body'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7a8c9eae66073c9c65725088eaefb5fcd2ec91b5aebcb4591e22f2ca026b62fb');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणती ग्रंथी अंतःस्रावी (Endocrine) नाही?', 'अवटू ग्रंथी (Thyroid)', 'पीयुषिका ग्रंथी (Pituitary)', 'अधिवृक्क ग्रंथी (Adrenal)', 'लाळ ग्रंथी (Salivary)', 'D', 'लाळ ग्रंथी ही नलिकायुक्त बाह्यस्रावी (Exocrine) ग्रंथी आहे. अवटू, पीयुषिका व अधिवृक्क ग्रंथी संप्रेरके थेट रक्तात सोडतात म्हणून त्या अंतःस्रावी आहेत.', 'NCERT Class 10 Science - Control and Coordination', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7a8c9eae66073c9c65725088eaefb5fcd2ec91b5aebcb4591e22f2ca026b62fb'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7a8c9eae66073c9c65725088eaefb5fcd2ec91b5aebcb4591e22f2ca026b62fb' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '7e5dc55ab5310248b04b8eaff17ce45a29d090b07aacd97f4be21d5a30d1fa7f', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '7e5dc55ab5310248b04b8eaff17ce45a29d090b07aacd97f4be21d5a30d1fa7f');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वाहतूक सिग्नलमध्ये थांबण्याचा संकेत नेहमी लाल रंगाचा का ठेवला जातो?', 'लाल रंग सर्वात स्वस्त असतो', 'लाल रंगाची तरंगलांबी सर्वाधिक असल्याने त्याचे विकिरण सर्वात कमी होते आणि तो दुरूनही स्पष्ट दिसतो', 'लाल रंग केवळ रात्रीच दिसतो', 'लाल रंगाचा वेग हवेत जास्त असतो', 'B', 'दृश्य प्रकाशातील लाल रंगाची तरंगलांबी सर्वात जास्त असल्याने धुके व धूळ यांच्यात त्याचे विकिरण (scattering) सर्वात कमी होते, म्हणून तो लांबूनही स्पष्ट दिसतो.', 'NCERT Class 10 Science - Human Eye & Colourful World', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '7e5dc55ab5310248b04b8eaff17ce45a29d090b07aacd97f4be21d5a30d1fa7f'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '7e5dc55ab5310248b04b8eaff17ce45a29d090b07aacd97f4be21d5a30d1fa7f' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'easy', 'verified', 'published', 'b4697848131b2e4adcc5210e4043f5f4681a9379c3b4b77aeab9986ba687294d', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'daily-science'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'b4697848131b2e4adcc5210e4043f5f4681a9379c3b4b77aeab9986ba687294d');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'प्रेशर कुकरमध्ये अन्न लवकर का शिजते?', 'पाण्याचा उत्कलनांक कमी होतो', 'आतील दाब वाढल्याने पाण्याचा उत्कलनांक 100°C पेक्षा जास्त वाढतो', 'कुकरमध्ये ऑक्सिजन नसतो', 'उष्णता अजिबात निर्माण होत नाही', 'B', 'वाफेच्या बंदिस्त दाबामुळे पाण्याचा उत्कलनांक 100°C पेक्षा जास्त (सुमारे 120°C पर्यंत) वाढतो, त्यामुळे उच्च तापमानात अन्न लवकर शिजते.', 'Maharashtra State Board Class 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'b4697848131b2e4adcc5210e4043f5f4681a9379c3b4b77aeab9986ba687294d'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'b4697848131b2e4adcc5210e4043f5f4681a9379c3b4b77aeab9986ba687294d' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '8a38a3a2e27aef83949312a761cd574d96af742f87a6f38baedb989a95714d7e', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '8a38a3a2e27aef83949312a761cd574d96af742f87a6f38baedb989a95714d7e');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'लोखंडी वस्तू गंजण्यापासून वाचवण्यासाठी त्यावर जस्ताचा (Zinc) पातळ थर दिला जातो. या प्रक्रियेला काय म्हणतात?', 'गॅल्व्हनायझेशन (जस्तलेपन)', 'ऊर्ध्वपातन', 'उत्कलन', 'संघनन', 'A', 'लोखंड किंवा पोलादावर जस्ताचा संरक्षणात्मक थर देण्याच्या प्रक्रियेस गॅल्व्हनायझेशन म्हणतात; त्यामुळे हवा व ओलाव्याशी संपर्क टळतो.', 'NCERT Class 10 Science - Metals and Non-metals', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '8a38a3a2e27aef83949312a761cd574d96af742f87a6f38baedb989a95714d7e'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '8a38a3a2e27aef83949312a761cd574d96af742f87a6f38baedb989a95714d7e' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'moderate', 'verified', 'published', '559fdde9f6ca7d2fa619d68441b213918494fce960acb115ee1afd1ecf693f38', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'human-body'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '559fdde9f6ca7d2fa619d68441b213918494fce960acb115ee1afd1ecf693f38');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'रक्तातील साखरेचे प्रमाण नियंत्रित ठेवणारे ''इन्सुलिन'' हे संप्रेरक शरीरातील कोणत्या ग्रंथीतून स्रवते?', 'यकृत', 'स्वादुपिंड (Pancreas)', 'मूत्रपिंड', 'फुफ्फुस', 'B', 'स्वादुपिंडातील लँगरहॅन्सच्या बीटा पेशींतून इन्सुलिन स्रवते. इन्सुलिनच्या कमतरतेमुळे मधुमेह होतो.', 'NCERT Class 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '559fdde9f6ca7d2fa619d68441b213918494fce960acb115ee1afd1ecf693f38'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '559fdde9f6ca7d2fa619d68441b213918494fce960acb115ee1afd1ecf693f38' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'difficult', 'verified', 'published', 'bc72b1aed4cef8c48ae68346a33151035126e8fe9d50cbac267c0a2aa413c11d', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'bc72b1aed4cef8c48ae68346a33151035126e8fe9d50cbac267c0a2aa413c11d');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'वाहनाच्या मागील बाजूचे (Rear-view) वाहन पाहण्यासाठी कोणत्या प्रकारचा आरसा वापरला जातो?', 'अंतर्वक्र आरसा', 'बहिर्वक्र आरसा (Convex Mirror)', 'सपाट आरसा', 'केवळ भिंग', 'B', 'बहिर्वक्र आरसा नेहमी लहान व सुलटी प्रतिमा देतो आणि त्याचे दृष्टिक्षेत्र खूप विस्तृत असल्याने वाहनामागील जास्त परिसर दिसतो.', 'NCERT Class 10 Science - Light', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'bc72b1aed4cef8c48ae68346a33151035126e8fe9d50cbac267c0a2aa413c11d'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'bc72b1aed4cef8c48ae68346a33151035126e8fe9d50cbac267c0a2aa413c11d' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'application_based', 'easy', 'verified', 'published', '12c23769d4a49fe851d1145d33f91c17f3f4dfba7c5741affca9acab7559ac61', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'daily-science'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '12c23769d4a49fe851d1145d33f91c17f3f4dfba7c5741affca9acab7559ac61');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'आम्लपित्त (Acidity) झाल्यास आराम मिळण्यासाठी डॉक्टर खाण्याच्या सोड्यासारखा किंवा मिल्क ऑफ मॅग्नेशियासारखा पदार्थ का देतात?', 'आम्लाची तीव्रता वाढवण्यासाठी', 'आम्लारीधर्मी पदार्थ जठरातील अतिरिक्त आम्लाचे उदासीनीकरण करतात', 'रक्तदाब वाढवण्यासाठी', 'पाणी काढून टाकण्यासाठी', 'B', 'मिल्क ऑफ मॅग्नेशिया (Mg(OH)2) हा सौम्य आम्लारी (प्रत्याम्ल/Antacid) असून तो जठरातील अतिरिक्त हायड्रोक्लोरिक आम्लाचे उदासीनीकरण करतो.', 'NCERT Class 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '12c23769d4a49fe851d1145d33f91c17f3f4dfba7c5741affca9acab7559ac61'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '12c23769d4a49fe851d1145d33f91c17f3f4dfba7c5741affca9acab7559ac61' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'f92bb2b0c4812ea7e9b1737338b8085c47867fc11b2d46d1cb8edd38385a33c0', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'biology'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'f92bb2b0c4812ea7e9b1737338b8085c47867fc11b2d46d1cb8edd38385a33c0');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'मानवी पेशीचे ''ऊर्जाकेंद्र'' (Powerhouse of the Cell) म्हणून कोणत्या अंगकाला ओळखले जाते?', 'रायबोझोम', 'तंतुकणिका (Mitochondria)', 'लायसोझोम', 'गॉल्जीकाय', 'B', 'तंतुकणिकांमध्ये पेशीय श्वसनाद्वारे ATP च्या स्वरूपात ऊर्जा निर्माण होते, म्हणून तिला पेशीचे ऊर्जाकेंद्र म्हणतात.', 'NCERT Class 9 Science - Fundamental Unit of Life', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'f92bb2b0c4812ea7e9b1737338b8085c47867fc11b2d46d1cb8edd38385a33c0'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'f92bb2b0c4812ea7e9b1737338b8085c47867fc11b2d46d1cb8edd38385a33c0' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'e21e90b8fb831d3b8c7889c53e9fe3fe707beb2bb17fff5989660f9e83a26f27', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'e21e90b8fb831d3b8c7889c53e9fe3fe707beb2bb17fff5989660f9e83a26f27');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'हवेत सर्वाधिक प्रमाणात आढळणारा वायू कोणता?', 'ऑक्सिजन', 'नायट्रोजन', 'कार्बन डायऑक्साईड', 'ऑर्गॉन', 'B', 'पृथ्वीच्या वातावरणात नायट्रोजन सुमारे 78%, ऑक्सिजन सुमारे 21%, ऑर्गॉन सुमारे 0.93% आणि कार्बन डायऑक्साईड सुमारे 0.04% आहे.', 'NCERT Class 6 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'e21e90b8fb831d3b8c7889c53e9fe3fe707beb2bb17fff5989660f9e83a26f27'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'e21e90b8fb831d3b8c7889c53e9fe3fe707beb2bb17fff5989660f9e83a26f27' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'c62ba5f14bc22adcf5ca3205bf1faf5d60f4da483465d7a725ad6e5c36df5a09', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'physics'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'c62ba5f14bc22adcf5ca3205bf1faf5d60f4da483465d7a725ad6e5c36df5a09');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'भूकंपाची तीव्रता मोजण्यासाठी खालीलपैकी कोणत्या उपकरणाचा उपयोग केला जातो?', 'बॅरोमीटर', 'सिस्मोग्राफ', 'हायग्रोमीटर', 'थर्मामीटर', 'B', 'सिस्मोग्राफ भूकंपीय लहरींची नोंद करतो. बॅरोमीटरने हवेचा दाब आणि हायग्रोमीटरने हवेतील आर्द्रता मोजली जाते.', 'Maharashtra State Board Class 8 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'c62ba5f14bc22adcf5ca3205bf1faf5d60f4da483465d7a725ad6e5c36df5a09'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'c62ba5f14bc22adcf5ca3205bf1faf5d60f4da483465d7a725ad6e5c36df5a09' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'easy', 'verified', 'published', 'fbafdb8e35493e56a7da912e40dc271800cf57884834b95a9447b07920820e07', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'human-body'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = 'fbafdb8e35493e56a7da912e40dc271800cf57884834b95a9447b07920820e07');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'निरोगी प्रौढ मानवी शरीराचे सामान्य तापमान किती असते?', '35°C', '37°C (98.6°F)', '40°C', '32°C', 'B', 'निरोगी मानवी शरीराचे सामान्य तापमान सुमारे 37°C किंवा 98.6°F असते.', 'NCERT Class 7 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = 'fbafdb8e35493e56a7da912e40dc271800cf57884834b95a9447b07920820e07'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = 'fbafdb8e35493e56a7da912e40dc271800cf57884834b95a9447b07920820e07' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '97af36de7321e94c835fe392a7fdc21e9246ab50d50030ba4e56817f83ba97e4', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'chemistry'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '97af36de7321e94c835fe392a7fdc21e9246ab50d50030ba4e56817f83ba97e4');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'खालीलपैकी कोणते मूलद्रव्य मानवी रक्तातील हिमोग्लोबिनमध्ये प्रामुख्याने आढळते?', 'तांबे', 'लोह (Iron)', 'चांदी', 'जस्त', 'B', 'लोह (Fe) हा हिमोग्लोबिनचा मुख्य घटक असून तो ऑक्सिजन वाहून नेण्यासाठी अत्यावश्यक असतो.', 'NCERT Class 10 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '97af36de7321e94c835fe392a7fdc21e9246ab50d50030ba4e56817f83ba97e4'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '97af36de7321e94c835fe392a7fdc21e9246ab50d50030ba4e56817f83ba97e4' AND current_version_id IS NULL;

INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, 'direct_mcq', 'moderate', 'verified', 'published', '988fd0b1d560f03c6c0c4783cdef2444e54d9a048d61d703437c57c6ebe4ae25', '2026-12-23T00:00:00.000Z'
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = 'daily-science'
WHERE s.slug = 'science'
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = '988fd0b1d560f03c6c0c4783cdef2444e54d9a048d61d703437c57c6ebe4ae25');
INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, 'पाण्याचे रासायनिक रेणूसूत्र कोणते आहे?', 'HO2', 'H2O', 'CO2', 'H2O2', 'B', 'पाण्याच्या एका रेणूत हायड्रोजनचे 2 अणू आणि ऑक्सिजनचा 1 अणू असतो (H2O). H2O2 हे हायड्रोजन पेरॉक्साईडचे सूत्र आहे.', 'NCERT Class 9 Science', NULL, '2026-12-23'
FROM questions q
WHERE q.fingerprint = '988fd0b1d560f03c6c0c4783cdef2444e54d9a048d61d703437c57c6ebe4ae25'
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);
UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = '988fd0b1d560f03c6c0c4783cdef2444e54d9a048d61d703437c57c6ebe4ae25' AND current_version_id IS NULL;
