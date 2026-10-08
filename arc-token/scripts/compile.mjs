import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import solc from "solc";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(projectRoot, "contracts", "ArcToken.sol");
const artifactDirectory = path.join(projectRoot, "artifacts");
const artifactPath = path.join(artifactDirectory, "ArcToken.json");

function resolveImport(importPath) {
  const candidates = [
    path.join(projectRoot, importPath),
    path.join(projectRoot, "node_modules", importPath),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return { contents: fs.readFileSync(candidate, "utf8") };
    }
  }

  return { error: `Import not found: ${importPath}` };
}

const input = {
  language: "Solidity",
  sources: {
    "contracts/ArcToken.sol": {
      content: fs.readFileSync(sourcePath, "utf8"),
    },
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200,
    },
    // Shanghai bytecode runs on Arc and keeps the local Ganache test portable.
    evmVersion: "shanghai",
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object", "metadata"],
      },
    },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input), { import: resolveImport }));
const diagnostics = output.errors ?? [];

for (const diagnostic of diagnostics) {
  const stream = diagnostic.severity === "error" ? process.stderr : process.stdout;
  stream.write(`${diagnostic.formattedMessage}\n`);
}

if (diagnostics.some(({ severity }) => severity === "error")) {
  process.exit(1);
}

const contract = output.contracts["contracts/ArcToken.sol"].ArcToken;
const artifact = {
  contractName: "ArcToken",
  sourceName: "contracts/ArcToken.sol",
  compiler: solc.version(),
  abi: contract.abi,
  bytecode: `0x${contract.evm.bytecode.object}`,
  deployedBytecode: `0x${contract.evm.deployedBytecode.object}`,
  metadata: JSON.parse(contract.metadata),
};

fs.mkdirSync(artifactDirectory, { recursive: true });
fs.writeFileSync(artifactPath, `${JSON.stringify(artifact, null, 2)}\n`);
console.log(`Compiled ArcToken with ${solc.version()}`);
console.log(`Artifact: ${path.relative(projectRoot, artifactPath)}`);
