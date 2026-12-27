import { randomBytes, pbkdf2Sync } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WRANGLER_CONFIG = join(__dirname, "../../backend/wrangler.jsonc");

function parseArgs(): { target: "--local" | "--remote"; email: string; name: string; password?: string } {
  const args = process.argv.slice(2);
  const target = args.includes("--remote") ? "--remote" : args.includes("--local") ? "--local" : null;
  if (!target) {
    throw new Error(
      "Usage: npm run admin:init -- --local|--remote --email admin@example.com [--name \"Admin Name\"] [--password \"...\"]",
    );
  }
  const emailIdx = args.indexOf("--email");
  const email = (emailIdx >= 0 ? args[emailIdx + 1] : args.find((a) => a.includes("@")))?.trim().toLowerCase() ?? "";
  if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) || email.length > 254) {
    throw new Error("Provide a valid --email address");
  }
  const nameIdx = args.indexOf("--name");
  const name = (nameIdx >= 0 && args[nameIdx + 1] ? args[nameIdx + 1] : "Platform Admin").trim();
  if (name.length < 2 || name.length > 120) {
    throw new Error("--name must be 2–120 characters");
  }
  const passIdx = args.indexOf("--password");
  const password = passIdx >= 0 ? args[passIdx + 1] : undefined;
  if (password !== undefined && (password.length < 12 || password.length > 128)) {
    throw new Error("--password must be 12–128 characters");
  }
  return { target, email, name, password };
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function main(): void {
  const { target, email, name, password: suppliedPassword } = parseArgs();
  const salt = randomBytes(32).toString("hex");
  const password = suppliedPassword ?? randomBytes(18).toString("base64url");
  const digest = pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");

  const sql = `
INSERT INTO users (name, email, password_hash, password_salt, role, account_status, preferred_language)
VALUES (${sqlString(name)}, ${sqlString(email)}, ${sqlString(digest)}, ${sqlString(salt)}, 'admin', 'active', 'en');
INSERT INTO audit_logs (actor_email, action, entity_type, details_json)
VALUES ('cli:initialize-admin', 'admin_initialized', 'user', ${sqlString(JSON.stringify({ email, target }))});
`;

  const tmpFile = join(__dirname, `admin-init-${salt.slice(0, 12)}.sql.tmp`);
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
    console.log("\nAdmin account created successfully.");
    console.log("Email:", email);
    if (!suppliedPassword) {
      console.log("Generated password (save immediately):", password);
    }
  } finally {
    unlinkSync(tmpFile);
  }
}

main();
