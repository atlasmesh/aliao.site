import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createPublicClient,
  createWalletClient,
  formatEther,
  formatUnits,
  http,
  parseGwei,
  parseUnits,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { arc, arcTestnet } from "viem/chains";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const artifactPath = path.join(projectRoot, "artifacts", "ArcToken.json");

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const selectedNetwork = (process.env.NETWORK ?? "testnet").trim().toLowerCase();
if (!new Set(["testnet", "mainnet"]).has(selectedNetwork)) {
  throw new Error("NETWORK must be either testnet or mainnet");
}

if (selectedNetwork === "mainnet" && process.env.ALLOW_MAINNET_DEPLOY !== "true") {
  throw new Error("Mainnet deployment blocked. Set ALLOW_MAINNET_DEPLOY=true after reviewing all settings.");
}

const privateKey = required("PRIVATE_KEY");
if (!/^0x[0-9a-fA-F]{64}$/.test(privateKey)) {
  throw new Error("PRIVATE_KEY must be a 32-byte hexadecimal key prefixed with 0x");
}

const tokenName = required("TOKEN_NAME");
const tokenSymbol = required("TOKEN_SYMBOL");
const tokenSupply = required("TOKEN_SUPPLY");
if (tokenName.length > 64) throw new Error("TOKEN_NAME must be 64 characters or fewer");
if (!/^[A-Za-z0-9]{2,12}$/.test(tokenSymbol)) {
  throw new Error("TOKEN_SYMBOL must contain 2-12 letters or numbers");
}

let initialSupply;
try {
  initialSupply = parseUnits(tokenSupply, 18);
} catch {
  throw new Error("TOKEN_SUPPLY must be a positive decimal number with no more than 18 decimal places");
}
if (initialSupply <= 0n) throw new Error("TOKEN_SUPPLY must be greater than zero");

const chain = selectedNetwork === "mainnet" ? arc : arcTestnet;
const defaultRpc = selectedNetwork === "mainnet"
  ? "https://rpc.mainnet.arc.io"
  : "https://rpc.testnet.arc.io";
const rpcUrl = process.env.RPC_URL?.trim() || defaultRpc;
const account = privateKeyToAccount(privateKey);
const transport = http(rpcUrl);
const publicClient = createPublicClient({ chain, transport });
const walletClient = createWalletClient({ account, chain, transport });

const connectedChainId = await publicClient.getChainId();
if (connectedChainId !== chain.id) {
  throw new Error(`RPC chain ID ${connectedChainId} does not match expected Arc chain ID ${chain.id}`);
}

const gasBalance = await publicClient.getBalance({ address: account.address });
if (gasBalance === 0n) {
  throw new Error(`${account.address} has no native USDC to pay deployment gas on ${chain.name}`);
}

if (!fs.existsSync(artifactPath)) {
  throw new Error("Missing artifact. Run npm run compile first.");
}
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

const estimatedFees = await publicClient.estimateFeesPerGas();
const minimumMaxFee = parseGwei("20");
const maxFeePerGas = estimatedFees.maxFeePerGas && estimatedFees.maxFeePerGas > minimumMaxFee
  ? estimatedFees.maxFeePerGas
  : minimumMaxFee;
const maxPriorityFeePerGas = estimatedFees.maxPriorityFeePerGas ?? parseGwei("1");

console.log(`Network: ${chain.name} (${chain.id})`);
console.log(`Deployer: ${account.address}`);
console.log(`Gas balance: ${formatEther(gasBalance)} USDC`);
console.log(`Token: ${tokenName} (${tokenSymbol})`);
console.log(`Fixed supply: ${formatUnits(initialSupply, 18)}`);

const hash = await walletClient.deployContract({
  account,
  abi: artifact.abi,
  bytecode: artifact.bytecode,
  args: [tokenName, tokenSymbol, initialSupply],
  maxFeePerGas,
  maxPriorityFeePerGas,
});

console.log(`Transaction: ${hash}`);
const receipt = await publicClient.waitForTransactionReceipt({ hash });
if (receipt.status !== "success" || !receipt.contractAddress) {
  throw new Error(`Deployment failed. Transaction: ${hash}`);
}

const deployment = {
  network: selectedNetwork,
  chainId: chain.id,
  rpcUrl,
  contractAddress: receipt.contractAddress,
  deployer: account.address,
  transactionHash: hash,
  blockNumber: receipt.blockNumber.toString(),
  token: {
    name: tokenName,
    symbol: tokenSymbol,
    decimals: 18,
    fixedSupply: formatUnits(initialSupply, 18),
  },
  deployedAt: new Date().toISOString(),
};

const deploymentDirectory = path.join(projectRoot, "deployments");
const deploymentPath = path.join(deploymentDirectory, `${selectedNetwork}-${Date.now()}.json`);
fs.mkdirSync(deploymentDirectory, { recursive: true });
fs.writeFileSync(deploymentPath, `${JSON.stringify(deployment, null, 2)}\n`);

const explorerBase = selectedNetwork === "mainnet"
  ? "https://explorer.arc.io/address"
  : "https://explorer.testnet.arc.io/address";
console.log(`Contract: ${receipt.contractAddress}`);
console.log(`Explorer: ${explorerBase}/${receipt.contractAddress}`);
console.log(`Saved: ${path.relative(projectRoot, deploymentPath)}`);
