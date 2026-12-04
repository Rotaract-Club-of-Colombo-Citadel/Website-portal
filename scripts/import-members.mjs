#!/usr/bin/env node
/**
 * CSV Member Importer -> Local JSON DB or Supabase `members` table.
 * Usage: node scripts/import-members.mjs path/to/members.csv
 * Expected columns: full_name,email,phone,role,avenue,ri_id,joined_at
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const csvPath = process.argv[2];
if (!csvPath || !fs.existsSync(csvPath)) {
  console.log("Usage: node scripts/import-members.mjs <path-to-members.csv>");
  console.log("Columns: full_name,email,phone,role,avenue,ri_id,joined_at");
  process.exit(0);
}

const raw = fs.readFileSync(csvPath, "utf8").trim();
const [headerLine, ...lines] = raw.split(/\r?\n/);
const headers = headerLine.split(",").map((h) => h.trim());

const dbPath = path.join(process.cwd(), ".data", "raccc-db.json");
if (!fs.existsSync(dbPath)) {
  console.error("Run the app once first (`npm run dev`) to initialize .data/raccc-db.json");
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
let imported = 0;

for (const line of lines) {
  if (!line.trim()) continue;
  const cols = line.split(",").map((c) => c.trim());
  const row = Object.fromEntries(headers.map((h, i) => [h, cols[i] ?? ""]));
  if (!row.full_name || !row.email) continue;

  const existing = db.members.find((m) => m.email.toLowerCase() === row.email.toLowerCase());
  if (existing) continue;

  db.members.push({
    id: crypto.randomUUID(),
    ri_id: row.ri_id || null,
    full_name: row.full_name,
    email: row.email.toLowerCase(),
    phone: row.phone || "",
    role: row.role || "MEMBER",
    avenue: row.avenue || "Club Service",
    qr_token: crypto.randomUUID(),
    status: "ACTIVE",
    joined_at: row.joined_at || new Date().toISOString().slice(0, 10),
  });
  imported++;
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log(`Imported ${imported} new member(s) into ${dbPath}`);
