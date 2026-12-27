import { describe, it, expect } from "vitest";
import {
  computeQuestionFingerprint,
  derivePasswordHash,
  randomHex,
  sha256Hex,
  timingSafeEqualHex,
} from "../src/utils/crypto";
import { escapeCsvCell, parseCsv } from "../src/utils/response";

describe("Security & CSV utilities", () => {
  it("hashes passwords with PBKDF2-SHA256 deterministically per salt", async () => {
    const salt = randomHex(32);
    const h1 = await derivePasswordHash("strong-test-pass-123", salt, 10_000);
    const h2 = await derivePasswordHash("strong-test-pass-123", salt, 10_000);
    const h3 = await derivePasswordHash("different-pass-123", salt, 10_000);

    expect(timingSafeEqualHex(h1, h2)).toBe(true);
    expect(timingSafeEqualHex(h1, h3)).toBe(false);
  });

  it("hashes session tokens cleanly with SHA-256", async () => {
    const token = randomHex(32);
    expect(token).toHaveLength(64);
    const digest = await sha256Hex(token);
    expect(digest).toHaveLength(64);
    expect(digest).not.toBe(token);
  });

  it("detects duplicate Marathi question text ignoring punctuation and whitespace", async () => {
    const fp1 = await computeQuestionFingerprint(
      "history",
      "छत्रपती शिवाजी महाराजांचा राज्याभिषेक कधी झाला?",
    );
    const fp2 = await computeQuestionFingerprint(
      "history",
      "  छत्रपती   शिवाजी महाराजांचा राज्याभिषेक कधी झाला  ",
    );
    expect(fp1).toBe(fp2);
  });

  it("neutralizes CSV formula injection safely", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+123")).toBe("'+123");
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
  });

  it("parses quoted Marathi CSV rows accurately", () => {
    const csv = `subject,topic,question_text_mr\nhistory,shivaji-maharaj,"छत्रपती शिवाजी महाराज, राज्याभिषेक"`;
    const rows = parseCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].question_text_mr).toBe("छत्रपती शिवाजी महाराज, राज्याभिषेक");
  });
});
