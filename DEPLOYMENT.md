# Deployment Guide

This guide covers deploying the Garden Factory contracts to Ethereum networks.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Local Development](#local-development)
4. [Testnet Deployment](#testnet-deployment)
5. [Mainnet Deployment](#mainnet-deployment)
6. [Verification](#verification)
7. [Post-Deployment](#post-deployment)

## Prerequisites

### Required

- Node.js 16+ and npm
- Ethereum wallet with private key
- ETH for gas fees:
  - Sepolia testnet: Get free ETH from faucets
  - Mainnet: ~0.5-1 ETH for full factory deployment

### Recommended

- Etherscan API key (for contract verification)
- Infura/Alchemy account (optional, uses public RPCs by default)

## Environment Setup

### 1. Install Dependencies

```bash
cd contracts
npm install
```

### 2. Configure Environment Variables

The project uses `@chainlink/env-enc` for encrypted environment variables.

```bash
# Set encryption password (one time)
npx env-enc set-pw

# Set environment variables
npx env-enc set
```

When prompted, enter:

- **PRIVATE_KEY**: Your deployer wallet private key (64 hex characters, without 0x prefix)
- **ETHERSCAN_API_KEY**: Your Etherscan API key for contract verification
- **SEPOLIA_RPC_URL** (optional): Defaults to `https://ethereum-sepolia.publicnode.com`
- **MAINNET_RPC_URL** (optional): Defaults to `https://ethereum.publicnode.com`

### 3. Verify Configuration

```bash
# View encrypted variables (without revealing values)
npx env-enc view

# Test compilation
npx hardhat compile
```

## Local Development

### Start Local Node

```bash
npx hardhat node
```

This starts a local Ethereum node at `http://localhost:8545` with test accounts.

### Deploy to Local Network

In a separate terminal:

```bash
npx hardhat deploy --network localhost --reset
```

This deploys all contracts in order:
1. Libraries (GardenHTML, GardenContributions)
2. Library-dependent contracts (GardenIndexConfigurable, GardenEssay)
3. Template deployer with SSTORE2-stored bytecode
4. GardenFactory with all dependencies

### Test Deployment

```bash
# Run full test suite
npx hardhat test

# Run specific test
npx hardhat test test/GardenFactory.test.ts

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

## Testnet Deployment

### 1. Get Testnet ETH

For Sepolia testnet:
- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

You'll need ~0.1-0.2 ETH for deployment.

### 2. Deploy to Sepolia

```bash
npx hardhat deploy --network sepolia
```

The deploy script will:
- Deploy all contracts in sequence
- Link libraries automatically
- Save deployment artifacts to `deployments/sepolia/`
- Auto-verify on Etherscan (if API key is set)

### 3. Verify Deployment

```bash
# Check deployment artifacts
ls deployments/sepolia/

# Should contain:
# - GardenFactory.json
# - GardenHTML.json
# - GardenContributions.json
# - GardenIndexConfigurable.json
# - GardenEssay.json
# - GardenTemplateDeployer.json
# - .chainId (contains 11155111)
```

### 4. Test on Sepolia

Plant a test garden:

```bash
# Use Remix or Etherscan's write interface
# Call GardenFactory.createGarden() with 0.01 ETH
```

Or use the factory interface at factory.garden (switch to Sepolia network).

## Mainnet Deployment

### ⚠️ Important Pre-Deployment Checks

Before deploying to mainnet:

1. ✅ **All tests passing**: `npx hardhat test`
2. ✅ **Verified on Sepolia**: Contracts deployed and verified on testnet
3. ✅ **Test garden created**: Successfully planted and tested a garden on Sepolia
4. ✅ **Private key secured**: Using hardware wallet or secure key management
5. ✅ **Sufficient ETH**: ~0.5-1 ETH in deployer wallet
6. ✅ **Gas price checked**: Monitor current gas prices on [etherscan.io/gastracker](https://etherscan.io/gastracker)

### Deployment Steps

#### 1. Compile Contracts

```bash
npx hardhat compile
```

Verify no compilation warnings or errors.

#### 2. Deploy to Mainnet

```bash
npx hardhat deploy --network mainnet
```

**This will:**
- Deploy all 6 core contracts
- Link libraries
- Save artifacts to `deployments/mainnet/`
- Verify on Etherscan (if API key configured)

**Expected gas costs** (at 30 gwei):
- GardenHTML: ~2-3M gas
- GardenContributions: ~2-3M gas
- GardenIndexConfigurable: ~1-2M gas
- GardenEssay: ~500k-1M gas
- GardenTemplateDeployer: ~4-6M gas (stores templates via SSTORE2)
- GardenFactory: ~1-2M gas

**Total: ~0.3-0.5 ETH** (varies with gas price)

#### 3. Monitor Deployment

Watch for:
- Each contract deployment transaction
- Library linking confirmations
- Verification status on Etherscan

The deployment script will output addresses as each contract deploys.

#### 4. Record Addresses

```bash
# Factory address
cat deployments/mainnet/GardenFactory.json | grep '"address"'

# All addresses
ls deployments/mainnet/*.json | xargs -I {} sh -c 'echo {}; cat {} | grep address'
```

Save these addresses securely. You'll need them for:
- Frontend configuration
- Documentation updates
- Future reference

## Verification

### Auto-Verification

If `ETHERSCAN_API_KEY` is set, contracts are verified automatically during deployment.

### Manual Verification

If auto-verification fails:

```bash
# Verify individual contract
npx hardhat verify --network mainnet <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>

# Verify a deployed garden
GARDEN=0xYourGardenAddress npx hardhat run scripts/verify-garden.js --network mainnet
```

### Verification Service

Run the auto-verification service to verify all unverified gardens:

```bash
# One-time verification
npx hardhat run scripts/verification-service.js --network mainnet

# Backfill mode (verify all existing gardens)
MODE=backfill npx hardhat run scripts/verification-service.js --network mainnet
```

The service:
- Monitors for new GardenPlanted events
- Extracts constructor args from events
- Submits verification to Etherscan
- Handles rate limits (5 req/sec for free tier)

## Post-Deployment

### 1. Test Garden Creation

Create a test garden to verify everything works:

```bash
# Via Etherscan Write Contract interface:
# 1. Connect wallet
# 2. Call createGarden() with:
#    - gardenTitle: "Test Garden"
#    - curatorName: "Test Curator"
#    - curatorUrl: "https://test.com"
#    - thankYouNames: []
#    - thankYouUrls: []
#    - unicodeSymbol: "⚘"
#    - exhibitionText: "Test exhibition"
#    - gardenUrls: []
#    - collectionTerm: "anthology"
#    - backgroundColor: "#ffffff"
#    - textColor: "#000000"
#    - Value: 0.01 ETH
```

### 2. Update Documentation

Update README.md with:
- Mainnet contract addresses
- Deployment block number
- Any configuration notes

### 3. Frontend Configuration

If deploying a factory interface (like factory.garden):

```javascript
const CONFIG = {
  FACTORY_ADDRESS: '0xYourFactoryAddress',
  CHAIN_ID: 1,
  CHAIN_NAME: 'Ethereum',
  RPC_URL: 'https://ethereum.publicnode.com',
  EXPLORER: 'https://etherscan.io'
};
```

### 4. Security Checks

- ✅ Verify factory ownership is set correctly
- ✅ Confirm planting fee is 0.01 ETH
- ✅ Test withdraw function (owner only)
- ✅ Verify template deployer has correct bytecode
- ✅ Test creating multiple gardens

## Common Issues

### Insufficient Funds

**Error**: "insufficient funds for gas * price + value"

**Solution**: Add more ETH to deployer wallet. Need ~0.5-1 ETH for full deployment.

### Nonce Too Low

**Error**: "nonce has already been used"

**Solution**:
```bash
npx hardhat clean
npx hardhat deploy --network mainnet --reset
```

### Verification Failed

**Error**: "Already Verified" or rate limit errors

**Solution**:
- Wait 30 seconds between verification attempts (Etherscan rate limit)
- Use verification service script for automatic retry
- Check Etherscan manually - contract may already be verified

### Gas Price Too High

**Solution**:
- Wait for lower gas prices (use [etherscan.io/gastracker](https://etherscan.io/gastracker))
- Or set custom gas price in hardhat.config.ts:

```typescript
networks: {
  mainnet: {
    // ...
    gasPrice: 20000000000, // 20 gwei
  }
}
```

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Contracts verified on testnet
- [ ] Test garden created successfully
- [ ] Private key secured
- [ ] Sufficient ETH in wallet (~0.5-1 ETH)
- [ ] Gas prices checked
- [ ] Etherscan API key configured

### During Deployment
- [ ] Compilation successful
- [ ] All 6 contracts deployed
- [ ] Libraries linked correctly
- [ ] No deployment errors
- [ ] Addresses recorded

### Post-Deployment
- [ ] All contracts verified on Etherscan
- [ ] Test garden created
- [ ] Factory ownership confirmed
- [ ] Withdraw function tested
- [ ] Documentation updated
- [ ] Frontend configured (if applicable)

## Network Configuration

### Sepolia Testnet

```
Chain ID: 11155111
RPC: https://ethereum-sepolia.publicnode.com
Explorer: https://sepolia.etherscan.io
```

### Ethereum Mainnet

```
Chain ID: 1
RPC: https://ethereum.publicnode.com
Explorer: https://etherscan.io
```

## Support

If you encounter issues:

1. Check contract is verified on Etherscan
2. Review deployment logs in terminal
3. Check `deployments/<network>/` for artifacts
4. Verify environment variables are set correctly
5. Test on Sepolia first before mainnet

## Additional Resources

- [Hardhat Deploy Docs](https://github.com/wighawag/hardhat-deploy)
- [Etherscan Verification](https://docs.etherscan.io/tutorials/verifying-contracts-programmatically)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Solady Library](https://github.com/Vectorized/solady)

---

**Ready to deploy? Start with Sepolia testnet, then proceed to mainnet when everything is tested and verified.**
