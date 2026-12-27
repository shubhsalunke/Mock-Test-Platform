import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WRANGLER_CONFIG = join(__dirname, "../../backend/wrangler.jsonc");

function main(): void {
  const args = process.argv.slice(2);
  const target = args.includes("--remote") ? "--remote" : "--local";
  const outIdx = args.indexOf("--out");
  const outPath =
    outIdx >= 0 && args[outIdx + 1]
      ? args[outIdx + 1]
      : join(__dirname, `../question-bank-export-${Date.now()}.json`);

  const wranglerBin = join(__dirname, "../../node_modules/.bin/wrangler");
  const query = `
SELECT
  s.slug AS subject,
  t.slug AS topic,
  q.question_format,
  q.difficulty,
  qv.question_text_mr,
  qv.option_a,
  qv.option_b,
  qv.option_c,
  qv.option_d,
  qv.correct_option,
  qv.explanation_mr,
  qv.source_reference,
  qv.source_date,
  qv.verification_date,
  q.verification_status,
  q.publication_status
FROM questions q
JOIN subjects s ON s.id = q.subject_id
JOIN topics t ON t.id = q.topic_id
JOIN question_versions qv ON qv.id = q.current_version_id
ORDER BY s.display_order, q.id;
`.replace(/\n/g, " ");

  const raw = execFileSync(
    wranglerBin,
    [
      "d1",
      "execute",
      "DB",
      target,
      "--config",
      WRANGLER_CONFIG,
      "--json",
      "--command",
      query,
    ],
    { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 },
  );

  const parsed = JSON.parse(raw) as Array<{ results: unknown[] }>;
  const rows = parsed[0]?.results ?? [];
  writeFileSync(outPath, JSON.stringify(rows, null, 2), "utf8");
  console.log(`Exported ${rows.length} questions to ${outPath}`);
}

main();
