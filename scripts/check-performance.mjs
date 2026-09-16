#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const budgets = [
  { file: "index.html", max: 80_000 },
  { file: "features.html", max: 40_000 },
  { file: "faq.html", max: 30_000 },
  { file: "pricing.html", max: 30_000 },
  { file: "css/aliao-ai.css", max: 90_000 },
  { file: "css/subpages.css", max: 30_000 },
  { file: "css/components/runtime.css", max: 30_000 },
  { file: "js/i18n.js", max: 90_000 },
  { file: "js/main.js", max: 65_000 },
];
const failures = [];

for (const budget of budgets) {
  const size = fs.statSync(path.join(root, budget.file)).size;
  if (size > budget.max) failures.push(`${budget.file}: ${size} bytes exceeds ${budget.max}`);
  else console.log(`OK ${budget.file}: ${size}/${budget.max} bytes`);
}

const groupBudgets = [
  { name: "CSS source", directories: ["css"], extension: ".css", max: 180_000 },
  { name: "JavaScript source", directories: ["js"], extension: ".js", max: 150_000 },
];

const filesWithin = (directory, extension) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const target = path.join(directory, entry.name);
  if (entry.isDirectory()) return filesWithin(target, extension);
  return entry.isFile() && target.endsWith(extension) ? [target] : [];
});

for (const group of groupBudgets) {
  const files = group.directories.flatMap((directory) => filesWithin(path.join(root, directory), group.extension));
  const size = files.reduce((total, file) => total + fs.statSync(file).size, 0);
  if (size > group.max) failures.push(`${group.name}: ${size} bytes exceeds ${group.max}`);
  else console.log(`OK ${group.name}: ${size}/${group.max} bytes`);
}

if (failures.length) {
  failures.forEach((failure) => console.error(`ERROR ${failure}`));
  process.exit(1);
}

console.log("Static performance budgets passed.");
