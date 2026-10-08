#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const registryPath = path.join(projectDir, "data", "public-facts.json");
const allowedStatuses = new Set(["verified-in-repo", "needs-founder-evidence"]);
const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "of", "on", "or", "the", "to", "with",
]);
const failures = [];

const insideProject = (relativePath) => {
  const fullPath = path.resolve(projectDir, relativePath);
  return fullPath === projectDir || fullPath.startsWith(`${projectDir}${path.sep}`) ? fullPath : null;
};

const claimKeywords = (claim) => [...new Set(
  claim
    .toLocaleLowerCase("en")
    .match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu)
    ?.filter((word) => !stopWords.has(word)) || [],
)];

let facts;
try {
  facts = JSON.parse(fs.readFileSync(registryPath, "utf8"));
} catch (error) {
  console.error(`Public facts registry is not readable JSON: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(facts)) {
  console.error("Public facts registry must be a JSON array.");
  process.exit(1);
}

const ids = new Set();
for (const [index, fact] of facts.entries()) {
  const label = fact?.id || `entry ${index + 1}`;
  const keys = fact && typeof fact === "object" ? Object.keys(fact).sort() : [];
  const expectedKeys = ["claim", "evidence", "id", "pages", "status"];
  if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
    failures.push(`${label}: expected only id, claim, evidence, pages and status`);
    continue;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fact.id)) failures.push(`${label}: id must be lowercase kebab-case`);
  if (ids.has(fact.id)) failures.push(`${label}: duplicate id`);
  ids.add(fact.id);
  if (typeof fact.claim !== "string" || !fact.claim.trim()) failures.push(`${label}: claim must be non-empty text`);
  if (!allowedStatuses.has(fact.status)) failures.push(`${label}: invalid status ${JSON.stringify(fact.status)}`);
  if (typeof fact.evidence !== "string" || !fact.evidence.trim()) {
    failures.push(`${label}: evidence must be one repository-relative file path`);
    continue;
  }

  const evidencePath = insideProject(fact.evidence);
  if (!evidencePath || !fs.existsSync(evidencePath) || !fs.statSync(evidencePath).isFile()) {
    failures.push(`${label}: evidence file does not exist (${fact.evidence})`);
  } else {
    const evidence = fs.readFileSync(evidencePath, "utf8").toLocaleLowerCase("en");
    const missingKeywords = claimKeywords(fact.claim).filter((keyword) => !evidence.includes(keyword));
    if (missingKeywords.length) failures.push(`${label}: evidence is missing claim keywords: ${missingKeywords.join(", ")}`);
  }

  if (!Array.isArray(fact.pages) || !fact.pages.length) {
    failures.push(`${label}: pages must be a non-empty array`);
    continue;
  }
  for (const page of fact.pages) {
    const pagePath = typeof page === "string" ? insideProject(page) : null;
    if (!pagePath || !fs.existsSync(pagePath) || !fs.statSync(pagePath).isFile()) {
      failures.push(`${label}: page does not exist (${String(page)})`);
    }
  }
}

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure}`));
  process.exit(1);
}

const pending = facts.filter((fact) => fact.status === "needs-founder-evidence").length;
console.log(`Public facts registry valid: ${facts.length} claims (${pending} need founder evidence).`);
