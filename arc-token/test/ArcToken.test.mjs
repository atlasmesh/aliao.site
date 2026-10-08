import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const artifact = JSON.parse(
  fs.readFileSync(path.join(projectRoot, "artifacts", "ArcToken.json"), "utf8"),
);

test("compiles a standard ERC-20 interface without a public mint function", () => {
  assert.match(artifact.compiler, /^0\.8\.37/);
  assert.ok(artifact.bytecode.startsWith("0x") && artifact.bytecode.length > 100);
  assert.ok(artifact.deployedBytecode.startsWith("0x") && artifact.deployedBytecode.length > 100);

  const constructor = artifact.abi.find(({ type }) => type === "constructor");
  assert.deepEqual(
    constructor.inputs.map(({ type }) => type),
    ["string", "string", "uint256"],
  );

  const functions = new Set(
    artifact.abi.filter(({ type }) => type === "function").map(({ name }) => name),
  );
  for (const standardFunction of [
    "name",
    "symbol",
    "decimals",
    "totalSupply",
    "balanceOf",
    "transfer",
    "approve",
    "allowance",
    "transferFrom",
  ]) {
    assert.ok(functions.has(standardFunction), `missing ERC-20 function: ${standardFunction}`);
  }
  assert.equal(functions.has("mint"), false);
  assert.equal(functions.has("mintTo"), false);
});

test("mints the initial supply exactly once in the constructor", () => {
  const source = fs.readFileSync(path.join(projectRoot, "contracts", "ArcToken.sol"), "utf8");
  assert.equal(source.match(/\b_mint\s*\(/g)?.length, 1);
  assert.match(source, /_mint\(msg\.sender, initialSupply_\);/);
  assert.match(source, /if \(initialSupply_ == 0\) revert InitialSupplyMustBePositive\(\);/);
});
