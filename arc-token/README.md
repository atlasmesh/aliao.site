# Arc 固定总量代币项目

这是一个独立的 Arc ERC-20 项目。合约部署时将全部代币铸造给部署钱包，之后没有公开增发函数。

## 安全设计

- 固定总量，部署后不能额外增发。
- 没有交易税、黑名单、冻结或隐藏管理员权限。
- 使用 OpenZeppelin ERC-20 实现。
- 默认部署 Arc Testnet；主网部署需要显式开启。
- 私钥仅从本地 `.env` 读取，且 `.env` 已被 Git 忽略。

## 环境要求

- Node.js 22 或更高版本
- 一个专门用于部署的 EVM 钱包
- Arc Testnet 上用于支付 Gas 的测试 USDC

Arc Testnet 参数：

- RPC：`https://rpc.testnet.arc.io`
- Chain ID：`5042002`
- 浏览器：<https://explorer.testnet.arc.io>
- Faucet：<https://faucet.circle.com>

## 安装与测试

```bash
cd arc-token
npm install
npm test
```

测试会真实编译 Solidity 合约，并检查 ERC-20 ABI、固定供应设计和部署脚本，不会使用真实资产或测试网资产。实际转账行为应在 Arc Testnet 部署后再验证一次。

## 配置代币

复制配置模板：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
NETWORK=testnet
RPC_URL=
PRIVATE_KEY=0x你的部署钱包私钥
TOKEN_NAME=My Arc Token
TOKEN_SYMBOL=MAT
TOKEN_SUPPLY=1000000
ALLOW_MAINNET_DEPLOY=false
```

`TOKEN_SUPPLY=1000000` 表示发行一百万枚代币。合约采用 ERC-20 常用的 18 位精度，部署脚本会自动换算最小单位。

不要把 `.env`、助记词或私钥发送给任何人，也不要将其提交到 Git。

## 测试网部署

1. 前往 <https://faucet.circle.com>，选择 Arc Testnet，为部署地址领取测试 USDC。
2. 确认 `.env` 中 `NETWORK=testnet`。
3. 运行：

```bash
npm run deploy
```

成功后终端会显示合约地址和浏览器链接，并在 `deployments/` 保存一份不含私钥的部署记录。

## 主网部署

只有在测试网验证完成、确认代币参数且完成必要的安全与法律审查后再考虑主网。

```env
NETWORK=mainnet
ALLOW_MAINNET_DEPLOY=true
```

部署钱包需要持有 Arc Mainnet 原生 USDC 以支付 Gas。再次运行 `npm run deploy` 即可。主网 RPC 和 Chain ID 会由 `viem` 的 Arc 网络配置自动选择。

## 重要说明

部署 ERC-20 只会创建代币合约，不会自动产生价格、流动性或交易市场。若要公开交易，还需要选择支持 Arc 的 DEX、建立交易对并提供流动性。公开销售或宣传投资收益前，应先完成所在地适用的法律与合规评估。
