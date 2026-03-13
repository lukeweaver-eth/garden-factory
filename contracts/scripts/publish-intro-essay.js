const hre = require("hardhat");
const marked = require("marked");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Publishing essay with account:", deployer.address);

  // Essay contract address from deployment
  const essayAddr = "0xF040F2784048293EBC78fb76cFA93d29a24A6f8e";
  const essay = await hre.ethers.getContractAt("Essay", essayAddr);

  // Verify ownership
  const owner = await essay.owner();
  if (owner.toLowerCase() !== deployer.address.toLowerCase()) {
    console.log("❌ You are not the owner of this essay contract");
    process.exit(1);
  }

  console.log("\n=== Publishing Intro Essay ===\n");

  const title = "Welcome to Essay Garden";
  const author = "Luke Weaver";

  // Write the essay in markdown
  const markdown = `# Welcome to Essay Garden

This is my personal anthology—a collection of essays, thoughts, and conceptual frameworks that I'm developing.

The Garden Factory provides a pattern for publishing durable, on-chain writing. Each essay lives permanently on Ethereum, rendered through smart contracts that implement the Sculpture interface.

## Why On-Chain?

Writing on-chain isn't about storing massive texts in expensive blockchain storage. It's about creating **durable references**—permanent addresses where ideas can be found, cited, and built upon.

The essays here use [SSTORE2](https://github.com/0xsequence/sstore2) for efficient storage, allowing larger pieces of writing to live on Ethereum without prohibitive costs.

## The Garden Pattern

The World Computer Sculpture Garden (2024) by [fff](https://0xfff.love) established a beautiful pattern: contracts as exhibition spaces. This Essay Garden extends that pattern—using contracts not just for art, but for long-form thought.

As I write, I'll share essays here. Some will be finished pieces. Others will be works in progress, conceptual sketches, or explorations of ideas still taking shape.

Thank you for visiting. I hope you find something useful.

—Luke`;

  // Convert markdown to HTML
  const html = marked.parse(markdown, { breaks: true, gfm: true });
  const bytes = new TextEncoder().encode(html);
  console.log(`Essay size: ${bytes.length} bytes`);

  // Check if we need 2-part storage
  const threshold = 24000;

  try {
    if (bytes.length <= threshold) {
      console.log("Publishing essay (single part)...");
      const tx = await essay.publish(title, author, html);
      console.log("Transaction sent:", tx.hash);
      await tx.wait();
    } else {
      console.log("Publishing essay (2 parts)...");
      // Find split point
      let splitPoint = threshold;
      while (new TextEncoder().encode(html.substring(0, splitPoint)).length > threshold && splitPoint > 0) {
        splitPoint--;
      }
      const lastClose = html.lastIndexOf('>', splitPoint);
      const lastOpen = html.lastIndexOf('<', splitPoint);
      if (lastOpen > lastClose && lastClose > 0) {
        splitPoint = lastOpen;
      }

      const part1 = html.substring(0, splitPoint);
      const part2 = html.substring(splitPoint);

      const tx = await essay.publishLarge(title, author, part1, part2);
      console.log("Transaction sent:", tx.hash);
      await tx.wait();
    }

    console.log("\n✅ Essay Published!\n");
    console.log("View on factory.garden:");
    console.log(`https://factory.garden/0x9e3F0eF42f0A1c2A4Ce5F32ead778936759E5851/essay`);
    console.log("\nOnce essay.garden is deployed:");
    console.log("https://essay.garden/essay");

  } catch (error) {
    console.log("❌ Failed:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
