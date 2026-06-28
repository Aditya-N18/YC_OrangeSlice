/**
 * Writes docs/customer-context/*.md for every portfolio account.
 * Run: npx tsx scripts/generate-account-briefs.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PORTFOLIO_ACCOUNTS } from "../convex/mock/portfolio.ts";
import { buildAccountBrief } from "../convex/mock/buildAccountBrief.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "docs", "customer-context");
mkdirSync(outDir, { recursive: true });

for (const account of PORTFOLIO_ACCOUNTS) {
  const path = join(outDir, `${account.slug}-account-brief.md`);
  writeFileSync(path, buildAccountBrief(account), "utf8");
  console.log(`Wrote ${path}`);
}

console.log(`\nDone — ${PORTFOLIO_ACCOUNTS.length} account briefs in docs/customer-context/`);
