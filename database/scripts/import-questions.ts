import { writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadAllQuestions, fingerprintQuestion } from "./validate-questions.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WRANGLER_CONFIG = join(__dirname, "../../backend/wrangler.jsonc");
const SEEDS_SQL_PATH = join(__dirname, "../seeds/questions.sql");

function sqlString(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "NULL";
  return `'${value.replace(/'/g, "''")}'`;
}

function generateSql(): string {
  const questions = loadAllQuestions();
  const lines: string[] = [
    "-- Auto-generated idempotent question bank seed from database/question-bank/*.json",
    "-- Run: npm run db:import or npm run db:seed:local",
    "PRAGMA foreign_keys = ON;",
    "",
  ];

  for (const q of questions) {
    const fp = fingerprintQuestion(q.subject, q.question_text_mr);
    const verifiedAt =
      q.verification_status === "verified" && q.verification_date
        ? sqlString(`${q.verification_date}T00:00:00.000Z`)
        : "NULL";

    lines.push(
      `INSERT INTO questions (subject_id, topic_id, question_format, difficulty, verification_status, publication_status, fingerprint, verified_at)
SELECT s.id, t.id, ${sqlString(q.question_format)}, ${sqlString(q.difficulty)}, ${sqlString(q.verification_status)}, ${sqlString(q.publication_status)}, ${sqlString(fp)}, ${verifiedAt}
FROM subjects s
JOIN topics t ON t.subject_id = s.id AND t.slug = ${sqlString(q.topic)}
WHERE s.slug = ${sqlString(q.subject)}
  AND NOT EXISTS (SELECT 1 FROM questions WHERE fingerprint = ${sqlString(fp)});`,
    );

    lines.push(
      `INSERT INTO question_versions (question_id, version_number, question_text_mr, option_a, option_b, option_c, option_d, correct_option, explanation_mr, source_reference, source_date, verification_date)
SELECT q.id, 1, ${sqlString(q.question_text_mr)}, ${sqlString(q.option_a)}, ${sqlString(q.option_b)}, ${sqlString(q.option_c)}, ${sqlString(q.option_d)}, ${sqlString(q.correct_option)}, ${sqlString(q.explanation_mr)}, ${sqlString(q.source_reference)}, ${sqlString(q.source_date ?? null)}, ${sqlString(q.verification_date ?? null)}
FROM questions q
WHERE q.fingerprint = ${sqlString(fp)}
  AND NOT EXISTS (SELECT 1 FROM question_versions qv WHERE qv.question_id = q.id);`,
    );

    lines.push(
      `UPDATE questions
SET current_version_id = (
  SELECT id FROM question_versions WHERE question_id = questions.id ORDER BY version_number DESC LIMIT 1
)
WHERE fingerprint = ${sqlString(fp)} AND current_version_id IS NULL;`,
    );
    lines.push("");
  }

  return lines.join("\n");
}

function main(): void {
  const args = process.argv.slice(2);
  const sql = generateSql();
  const generateOnly = args.includes("--generate-sql");

  if (generateOnly) {
    writeFileSync(SEEDS_SQL_PATH, sql, "utf8");
    console.log(`Generated ${SEEDS_SQL_PATH}`);
    return;
  }

  const target = args.includes("--remote") ? "--remote" : "--local";
  const tmpFile = join(__dirname, `import-${Date.now()}.sql.tmp`);
  writeFileSync(tmpFile, sql, { encoding: "utf8", mode: 0o600 });
  try {
    const wranglerBin = join(__dirname, "../../node_modules/.bin/wrangler");
    execFileSync(
      wranglerBin,
      [
        "d1",
        "execute",
        "DB",
        target,
        "--config",
        WRANGLER_CONFIG,
        "--file",
        tmpFile,
        "--yes",
      ],
      { stdio: "inherit" },
    );
    console.log(`Question bank imported to ${target} D1 successfully.`);
  } finally {
    unlinkSync(tmpFile);
  }
}

main();
