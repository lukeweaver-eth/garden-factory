# Garden Factory

**Deploy permanent, on-chain art exhibitions on Ethereum.**

Garden Factory is a smart contract system that allows anyone to create their own curated collection of on-chain artworks called "gardens." Each garden is a permanent exhibition living entirely on the Ethereum blockchain, accessible via web3:// protocol or traditional web interfaces.

## What is Garden Factory?

**Garden Factory** creates "gardens" — curated collections of "sculptures" (smart contracts) that render as HTML directly from the blockchain.

### Key Concepts

- **Garden**: A curated collection that lives permanently on-chain
- **Sculpture**: Any smart contract implementing the `Sculpture` interface
- **Factory**: The main contract that deploys new gardens (0.01 ETH planting fee)
- **On-chain HTML**: Gardens serve HTML directly from blockchain storage

### The Sculpture Interface

```solidity
interface Sculpture {
    function title() external view returns (string memory);
    function authors() external view returns (string[] memory);
    function addresses() external view returns (address[] memory);
    function urls() external view returns (string[] memory);
    function text() external view returns (string memory);
}
```

Any contract implementing these five functions can be added to a garden.

## Quick Start

### Installation

```bash
cd contracts
npm install
```

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Deploy to Local Network

```bash
# Terminal 1: Start local node
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat deploy --network localhost --reset
```

### Deploy to Testnet

```bash
# Set up encrypted environment variables
npx env-enc set-pw
npx env-enc set

# Deploy to Sepolia
npx hardhat deploy --network sepolia
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete deployment instructions.

## Architecture

Each garden consists of five interconnected contracts:

```
┌─────────────────────────────────────┐
│      GardenConfigurable             │
│  (Main Garden Contract)             │
│                                     │
│  - Owns array of sculpture addresses│
│  - Delegates rendering to Renderer  │
│  - Implements Sculpture interface   │
│  - Has FlowerGuestbook              │
└──────────┬──────────────────────────┘
           │
           ├─► GardenRendererConfigurable
           │   (Generates HTML)
           │
           ├─► ModConfigurable
           │   (Stores curator data via SSTORE2)
           │
           ├─► GardenEssay
           │   (Renders intro essay HTML)
           │
           └─► Essay
               (Essay content contract)
```

### Core Contracts

- **GardenFactory** - Deploys new gardens with 0.01 ETH planting fee
- **GardenTemplateDeployer** - Stores pre-compiled templates via SSTORE2
- **GardenConfigurable** - Main garden contract, owns sculpture array
- **GardenRendererConfigurable** - Generates HTML from garden state
- **ModConfigurable** - Stores curator info and exhibition text
- **GardenHTML** & **GardenContributions** - Shared rendering libraries
- **GardenEssay** - Renders introductory essay
- **Essay** - Stores essay content (owner-controlled)

## Creating Sculptures

See [SCULPTURE-GUIDE.md](SCULPTURE-GUIDE.md) for detailed instructions on creating sculptures.

### Simple Example

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract TextSculpture is Sculpture {
    function title() external pure returns (string memory) {
        return "Hello World";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Your Name";
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        return new string[](0);
    }

    function text() external pure returns (string memory) {
        return "This is my first on-chain sculpture.";
    }
}
```

## Contract Addresses

### Ethereum Mainnet

- **GardenFactory**: `0x2ac9Ae22f0D5A4fAEAdeABbfF24403bC7194Fbcd`
- **GardenHTML**: `0x329058779868DfF4aa194bC2C702c71DED3c8703`
- **GardenContributions**: `0x54DD3f7Ff07715041fBb4cD7CF801b6556300938`
- **GardenIndexConfigurable**: `0x902E7A517f791e76af1aa162aDd6Bb793a77daf7`
- **GardenEssay**: `0x2258F27551a5493890dc02D9F1CFA216b1BF8d3b`
- **GardenTemplateDeployer**: `0xeec2337cfE454C7bd1f88D240D466279e2475549`

### Sepolia Testnet

- **GardenFactory**: `0x41219A7fF46689336cA6109b971A33179837852e`
- **GardenHTML**: `0x9b1142D32e17a03ded27372Ae0f3D565f0F7EaA3`
- **GardenContributions**: `0xe8C98937Ca7db67d902A36509bF4cb09Ea57D669`
- **GardenIndexConfigurable**: `0x6700d269995BDA2214E488BFDc2457711AdFa722`
- **GardenEssay**: `0x72Ba946EFEF041fc9327b3af7a187498cACdc5A2`
- **GardenTemplateDeployer**: `0x1555D8964414491E4Bb235DdEaEAeb2B63b56d41`

## Live Examples

- **Factory**: [https://factory.garden](https://factory.garden)
- **Essay Garden**: [https://essay.garden](https://essay.garden) - Example garden by Luke Weaver

## Features

### For Garden Curators

- **Plant a Garden**: Pay 0.01 ETH to deploy your own curated collection
- **Add Sculptures**: Add any contract implementing the Sculpture interface
- **Publish Essays**: Write introductory essays stored on-chain via SSTORE2
- **Guest Books**: Built-in visitor message system
- **Custom Styling**: Configure colors, symbols, and collection terms
- **Custom Domains**: Serve your garden from your own domain

### For Developers

- **Open Protocol**: Anyone can implement the Sculpture interface
- **Composable**: Sculptures can reference other sculptures
- **Permanent**: All content stored on Ethereum
- **Gas Efficient**: Uses SSTORE2 for large data storage
- **Verified Contracts**: All contracts verified on Etherscan
- **Well Tested**: Comprehensive test suite

## Development

### Prerequisites

- Node.js 16+
- npm or yarn

### Environment Setup

```bash
cd contracts
npx env-enc set-pw  # Set password for encrypted env vars
npx env-enc set     # Set PRIVATE_KEY and ETHERSCAN_API_KEY
```

### Testing

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/GardenFactory.test.ts

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

### Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete instructions.

### Verification

After deployment, verify contracts on Etherscan:

```bash
# Verify a specific garden
GARDEN=0xYourGardenAddress npx hardhat run scripts/verify-garden.js --network mainnet

# Run auto-verification service
npx hardhat run scripts/verification-service.js --network mainnet
```

## Gas Costs (Estimated on Mainnet)

| Operation | Gas Cost |
|-----------|----------|
| Plant garden | ~3-4M gas |
| Add sculptures | ~50-100k gas |
| Publish essay (<10KB) | ~500k-1M gas |
| Sign guestbook | ~50k gas |

_Costs vary with network conditions and content size_

## Storage Limits

- **Essay contract**: ~48KB total (24KB per SSTORE2 part)
- **Mod contract**: ~48KB for exhibition text
- **Guestbook**: Unlimited entries
- **Sculptures**: Unlimited array

## Best Practices

1. **Start simple** - Deploy a TextSculpture before complex contracts
2. **Test on Sepolia** - Verify everything works before mainnet
3. **Use SSTORE2** - For any text >1KB
4. **Verify contracts** - Make your code readable on Etherscan
5. **Plan your garden** - Consider theme and coherence
6. **Backup addresses** - Record all contract addresses

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md) - Deploy your own factory or garden
- [SCULPTURE-GUIDE.md](SCULPTURE-GUIDE.md) - Create sculptures
- [contracts/](contracts/) - Source code and tests

## Concept & Origins

Garden Factory originates from the **World Computer Sculpture Garden** created by [fff](https://0xfff.love) in 2024, which established the pattern for on-chain exhibitions.

The factory extends this invitation to everyone:

> "I invite you into the garden of many gardens — an open ground for all to plant."

**Philosophy**: With AI assistance, anyone can now deploy sculptures and plant gardens without deep Solidity knowledge. The factory is an encouragement to become a gardener — to exhibit collections, own anthologies, and create public program sketchbooks.

## License

MIT

## Links

- **Live Factory**: https://factory.garden
- **Example Garden**: https://essay.garden
- **Etherscan (Mainnet)**: https://etherscan.io/address/0x2ac9Ae22f0D5A4fAEAdeABbfF24403bC7194Fbcd
- **Etherscan (Sepolia)**: https://sepolia.etherscan.io/address/0x41219A7fF46689336cA6109b971A33179837852e

---

**The infinite garden awaits. All that's required is the willingness to plant.**
