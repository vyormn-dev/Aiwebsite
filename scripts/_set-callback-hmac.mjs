import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const raw = readFileSync("D:/Projects/meeting transcript/.env", "utf8");
let secret = "";
for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed.startsWith("N8N_WEBHOOK_HMAC_SECRET=")) continue;
  secret = trimmed.slice("N8N_WEBHOOK_HMAC_SECRET=".length).trim();
  if (
    (secret.startsWith('"') && secret.endsWith('"')) ||
    (secret.startsWith("'") && secret.endsWith("'"))
  ) {
    secret = secret.slice(1, -1);
  }
}

if (secret.length < 16) {
  console.error("HMAC secret missing or shorter than 16 characters");
  process.exit(1);
}

const result = spawnSync(
  "npx",
  [
    "vercel",
    "env",
    "add",
    "N8N_WEBHOOK_HMAC_SECRET",
    "--environment",
    "production,preview",
    "--sensitive",
    "--value",
    secret,
    "--yes",
    "--force",
  ],
  {
    cwd: "D:/Projects/AIwebsite",
    encoding: "utf8",
    shell: true,
  },
);

const redact = (text) => String(text || "").split(secret).join("[redacted]");
console.log(`exit ${result.status}`);
console.log(redact(result.stdout));
console.log(redact(result.stderr));
process.exit(result.status ?? 1);
