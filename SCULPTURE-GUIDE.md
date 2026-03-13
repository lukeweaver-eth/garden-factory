# Sculpture Creation Guide

Learn how to create sculptures for Garden Factory — smart contracts that implement the `Sculpture` interface and can be displayed in on-chain gardens.

## Table of Contents

1. [The Sculpture Interface](#the-sculpture-interface)
2. [Simple Examples](#simple-examples)
3. [Advanced Techniques](#advanced-techniques)
4. [Deployment & Verification](#deployment--verification)
5. [Best Practices](#best-practices)

## The Sculpture Interface

Every sculpture must implement these five functions:

```solidity
interface Sculpture {
    function title() external view returns (string memory);
    function authors() external view returns (string[] memory);
    function addresses() external view returns (address[] memory);
    function urls() external view returns (string[] memory);
    function text() external view returns (string memory);
}
```

### Function Specifications

**title()**: Returns the name of the artwork
- Should be concise and descriptive
- Example: `"Digital Permanence"`, `"Block Explorer"`

**authors()**: Returns array of creator names
- Can include multiple authors
- Use consistent naming (address, ENS, pseudonym)
- Example: `["Alice", "Bob"]`

**addresses()**: Returns array of related contract addresses
- Often includes `address(this)`
- Can reference other contracts
- Example: `[address(this), otherContract]`

**urls()**: Returns array of related URLs
- External links, documentation, etc.
- Can be empty array
- Example: `["https://yoursite.com", "https://docs.com"]`

**text()**: Returns the artwork's content
- This is where your creative work lives
- Can be text, HTML, SVG, markdown, etc.
- Large content should use SSTORE2 (see Essay contract)

## Simple Examples

### 1. Basic Text Sculpture

The simplest possible sculpture:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract HelloWorldSculpture is Sculpture {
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
        return new string[](0); // No URLs
    }

    function text() external pure returns (string memory) {
        return "This is my first on-chain sculpture. "
               "It will exist on Ethereum forever.";
    }
}
```

**To deploy:**
```bash
# Copy Sculpture.sol from contracts/contracts/
# Compile and deploy via Remix, Hardhat, or Foundry
```

### 2. Poem Sculpture

Store a poem with line breaks:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract PoemSculpture is Sculpture {
    function title() external pure returns (string memory) {
        return "Digital Permanence";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Poet Name";
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        string[] memory u = new string[](1);
        u[0] = "https://yoursite.com";
        return u;
    }

    function text() external pure returns (string memory) {
        return string.concat(
            "In blocks we trust,\n",
            "In code we write,\n",
            "Forever stored,\n",
            "In Ethereum's light.\n\n",
            "No server can delete,\n",
            "No admin can erase,\n",
            "These words persist,\n",
            "In blockchain space."
        );
    }
}
```

### 3. Configurable Text Sculpture

Allow constructor customization:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract ConfigurableTextSculpture is Sculpture {
    string private _title;
    string private _author;
    string private _content;
    string private _url;

    constructor(
        string memory sculptureTitle,
        string memory authorName,
        string memory content,
        string memory url
    ) {
        _title = sculptureTitle;
        _author = authorName;
        _content = content;
        _url = url;
    }

    function title() external view returns (string memory) {
        return _title;
    }

    function authors() external view returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = _author;
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external view returns (string[] memory) {
        if (bytes(_url).length == 0) {
            return new string[](0);
        }
        string[] memory u = new string[](1);
        u[0] = _url;
        return u;
    }

    function text() external view returns (string memory) {
        return _content;
    }
}
```

**Deploy with custom values:**
```solidity
new ConfigurableTextSculpture(
    "My Sculpture",
    "Artist Name",
    "This is my unique content that I specified at deployment.",
    "https://mysite.com"
);
```

## Advanced Techniques

### 4. Block-Aware Sculpture

Content that changes based on current block:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract BlockAwareSculpture is Sculpture {
    uint256 public immutable birthBlock;

    constructor() {
        birthBlock = block.number;
    }

    function title() external pure returns (string memory) {
        return "Living Block";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Block Artist";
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

    function text() external view returns (string memory) {
        uint256 age = block.number - birthBlock;
        uint256 mood = block.number % 5;

        string memory feeling;
        if (mood == 0) feeling = "contemplative";
        else if (mood == 1) feeling = "energetic";
        else if (mood == 2) feeling = "serene";
        else if (mood == 3) feeling = "curious";
        else feeling = "determined";

        return string.concat(
            "I was born in block ", _toString(birthBlock), ".\n\n",
            "I am now ", _toString(age), " blocks old.\n\n",
            "Current block: ", _toString(block.number), "\n\n",
            "Today I am feeling ", feeling, ".\n\n",
            "Check back later and I might feel differently."
        );
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
```

### 5. Interactive Sculpture (Guestbook)

Allow visitors to contribute:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract InteractiveSculpture is Sculpture {
    struct Message {
        address author;
        string content;
        uint256 timestamp;
    }

    Message[] public messages;

    event MessageAdded(address indexed author, string content);

    function addMessage(string memory content) external {
        messages.push(Message({
            author: msg.sender,
            content: content,
            timestamp: block.timestamp
        }));
        emit MessageAdded(msg.sender, content);
    }

    function title() external pure returns (string memory) {
        return "Collaborative Wall";
    }

    function authors() external view returns (string[] memory) {
        // Include all contributors as authors
        string[] memory a = new string[](messages.length + 1);
        a[0] = "Original Creator";
        for (uint i = 0; i < messages.length; i++) {
            a[i + 1] = _toHexString(messages[i].author);
        }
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

    function text() external view returns (string memory) {
        if (messages.length == 0) {
            return "No messages yet. Be the first to contribute by calling addMessage()!";
        }

        string memory result = string.concat(
            "Messages from the community:\n\n",
            _toString(messages.length), " total messages\n\n"
        );

        // Show last 10 messages
        uint256 start = messages.length > 10 ? messages.length - 10 : 0;
        for (uint i = start; i < messages.length; i++) {
            result = string.concat(
                result,
                _toString(i + 1), ". ",
                messages[i].content,
                " - ", _toHexString(messages[i].author),
                "\n\n"
            );
        }

        return result;
    }

    // Helper functions
    function _toHexString(address addr) internal pure returns (string memory) {
        bytes memory buffer = new bytes(42);
        buffer[0] = '0';
        buffer[1] = 'x';
        for (uint256 i = 0; i < 20; i++) {
            bytes1 b = bytes1(uint8(uint(uint160(addr)) / (2**(8*(19 - i)))));
            bytes1 hi = bytes1(uint8(b) / 16);
            bytes1 lo = bytes1(uint8(b) - 16 * uint8(hi));
            buffer[2*i+2] = _char(hi);
            buffer[2*i+3] = _char(lo);
        }
        return string(buffer);
    }

    function _char(bytes1 b) internal pure returns (bytes1 c) {
        if (uint8(b) < 10) return bytes1(uint8(b) + 0x30);
        else return bytes1(uint8(b) + 0x57);
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
```

### 6. On-Chain SVG Sculpture

Generate SVG graphics:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./Sculpture.sol";

contract SVGSculpture is Sculpture {
    function title() external pure returns (string memory) {
        return "Generative Circle";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "SVG Artist";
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

    function text() external view returns (string memory) {
        // Use recent block hash as randomness source
        uint256 seed = uint256(blockhash(block.number - 1));

        // Derive circle properties from seed
        uint256 x = 50 + (seed % 400);
        uint256 y = 50 + ((seed / 1000) % 400);
        uint256 r = (seed % 6) * 10 + 10;
        string memory color = _getColor(seed % 7);

        return string.concat(
            '<svg width="500" height="500" xmlns="http://www.w3.org/2000/svg">',
            '<rect width="500" height="500" fill="#f0f0f0"/>',
            '<circle cx="', _toString(x), '" cy="', _toString(y),
            '" r="', _toString(r), '" fill="', color, '" />',
            '<text x="250" y="480" text-anchor="middle" font-family="monospace" font-size="12">',
            'Generated from block ', _toString(block.number - 1),
            '</text>',
            '</svg>'
        );
    }

    function _getColor(uint256 index) internal pure returns (string memory) {
        if (index == 0) return "#ff6b6b";
        if (index == 1) return "#4ecdc4";
        if (index == 2) return "#45b7d1";
        if (index == 3) return "#96ceb4";
        if (index == 4) return "#ffeaa7";
        if (index == 5) return "#dfe6e9";
        return "#fd79a8";
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
```

### 7. Using OpenZeppelin Libraries

Access control and ownership:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./Sculpture.sol";

contract OwnedSculpture is Sculpture, Ownable {
    string private _content;

    constructor(string memory initialContent) Ownable(msg.sender) {
        _content = initialContent;
    }

    // Owner can update content
    function updateContent(string memory newContent) external onlyOwner {
        _content = newContent;
    }

    function title() external pure returns (string memory) {
        return "Evolving Sculpture";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Artist Name";
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](2);
        addrs[0] = address(this);
        addrs[1] = owner(); // Include owner address
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        return new string[](0);
    }

    function text() external view returns (string memory) {
        return string.concat(
            _content,
            "\n\n---\n\n",
            "This sculpture can be updated by its owner.\n",
            "Owner: ", _toHexString(owner())
        );
    }

    function _toHexString(address addr) internal pure returns (string memory) {
        bytes memory buffer = new bytes(42);
        buffer[0] = '0';
        buffer[1] = 'x';
        for (uint256 i = 0; i < 20; i++) {
            bytes1 b = bytes1(uint8(uint(uint160(addr)) / (2**(8*(19 - i)))));
            bytes1 hi = bytes1(uint8(b) / 16);
            bytes1 lo = bytes1(uint8(b) - 16 * uint8(hi));
            buffer[2*i+2] = _char(hi);
            buffer[2*i+3] = _char(lo);
        }
        return string(buffer);
    }

    function _char(bytes1 b) internal pure returns (bytes1 c) {
        if (uint8(b) < 10) return bytes1(uint8(b) + 0x30);
        else return bytes1(uint8(b) + 0x57);
    }
}
```

## Deployment & Verification

### Using Hardhat

1. **Create deployment script** (`contracts/scripts/deploy-my-sculpture.js`):

```javascript
const hre = require("hardhat");

async function main() {
  const Sculpture = await hre.ethers.getContractFactory("HelloWorldSculpture");
  const sculpture = await Sculpture.deploy();
  await sculpture.waitForDeployment();

  console.log("Sculpture deployed to:", await sculpture.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

2. **Deploy**:

```bash
npx hardhat run scripts/deploy-my-sculpture.js --network sepolia
```

3. **Verify**:

```bash
npx hardhat verify --network sepolia <SCULPTURE_ADDRESS>
```

### Using Remix

1. Go to [remix.ethereum.org](https://remix.ethereum.org)
2. Create new file with your sculpture code
3. Import Sculpture.sol interface
4. Compile (Solidity 0.8.28+)
5. Deploy via MetaMask to Sepolia or Mainnet
6. Verify on Etherscan manually

### Using Foundry

```bash
forge create --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  src/HelloWorldSculpture.sol:HelloWorldSculpture
```

## Best Practices

### Gas Efficiency

1. **Use `pure` when possible**: If function doesn't read state, mark as `pure`
2. **Use `immutable` for constructor values**: Saves gas on reads
3. **Minimize storage**: Keep state variables minimal
4. **Use SSTORE2 for large content**: See Essay contract for examples

### Content Guidelines

1. **Keep `text()` reasonable**: Very large returns cost gas when called
2. **Consider pagination**: For large datasets, implement view functions
3. **Use events**: Emit events for interactive sculptures
4. **Plan for permanence**: Content is immutable unless you design update mechanisms

### Security

1. **Validate inputs**: Check strings aren't empty if required
2. **Use OpenZeppelin**: Leverage audited libraries for access control
3. **Test thoroughly**: Write unit tests before mainnet deployment
4. **Verify contracts**: Always verify source on Etherscan

### Testing

Example test for a sculpture:

```javascript
const { expect } = require("chai");

describe("HelloWorldSculpture", function () {
  let sculpture;

  beforeEach(async function () {
    const Sculpture = await ethers.getContractFactory("HelloWorldSculpture");
    sculpture = await Sculpture.deploy();
  });

  it("Should return correct title", async function () {
    expect(await sculpture.title()).to.equal("Hello World");
  });

  it("Should return authors array", async function () {
    const authors = await sculpture.authors();
    expect(authors.length).to.equal(1);
    expect(authors[0]).to.equal("Your Name");
  });

  it("Should return text content", async function () {
    const text = await sculpture.text();
    expect(text.length).to.be.greaterThan(0);
  });
});
```

## Adding to Your Garden

Once deployed and verified:

1. **Via factory.garden**:
   - Go to "Manage" tab
   - Connect wallet
   - Select your garden
   - Enter sculpture address
   - Click "Add Sculpture"

2. **Via Etherscan**:
   - Navigate to your garden contract
   - "Write Contract" tab
   - Connect wallet
   - Call `setSculptures([...existingSculptures, newSculptureAddress])`

3. **Via Hardhat script**:

```javascript
const garden = await ethers.getContractAt("GardenConfigurable", gardenAddress);
const current = await garden.getSculptures();
await garden.setSculptures([...current, sculptureAddress]);
```

## Resources

- **Example Sculptures**: See `contracts/contracts/examples/`
- **Sculpture Interface**: `contracts/contracts/Sculpture.sol`
- **Essay Contract**: `contracts/contracts/Essay.sol` (for large text content)
- **OpenZeppelin**: https://docs.openzeppelin.com/contracts
- **Solady**: https://github.com/Vectorized/solady

---

**Ready to create? Start with a simple TextSculpture, deploy to Sepolia, then build more complex sculptures as you learn.**
