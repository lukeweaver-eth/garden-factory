/**
 * Garden Verification Service
 *
 * Watches for new gardens and automatically verifies them on Etherscan.
 * Run this on your local machine or a server to provide verification as a service.
 *
 * Usage:
 *   npx hardhat run scripts/verification-service.js --network mainnet
 *
 * Environment variables required:
 *   ETHERSCAN_API_KEY - Your Etherscan API key
 *   MAINNET_RPC_URL - RPC endpoint (or use default public node)
 *
 * How it works:
 *   1. Watches for GardenPlanted events from the factory
 *   2. Reads GardenConstructorArgs event for that garden
 *   3. Verifies all 5 contracts (Mod, Essay, Garden, Renderer, Web)
 *   4. Logs results and continues watching
 *
 * Can be run continuously or manually after gardens are planted.
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

// Track verified gardens to avoid duplicates
const VERIFIED_FILE = path.join(__dirname, ".verified-gardens.json");

function loadVerifiedGardens() {
  try {
    return JSON.parse(fs.readFileSync(VERIFIED_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveVerifiedGarden(network, gardenAddress) {
  const verified = loadVerifiedGardens();
  if (!verified[network]) verified[network] = [];
  if (!verified[network].includes(gardenAddress)) {
    verified[network].push(gardenAddress);
    fs.writeFileSync(VERIFIED_FILE, JSON.stringify(verified, null, 2));
  }
}

function isVerified(network, gardenAddress) {
  const verified = loadVerifiedGardens();
  return verified[network]?.includes(gardenAddress) || false;
}

async function verifyContract(address, constructorArguments, contractName, libraries = {}) {
  if (!process.env.ETHERSCAN_API_KEY) {
    console.log(`  �  ETHERSCAN_API_KEY not set`);
    return false;
  }

  try {
    console.log(`  Verifying ${contractName}...`);
    await hre.run("verify:verify", {
      address,
      constructorArguments,
      libraries,
    });
    console.log(`   ${contractName} verified`);
    return true;
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log(`    ${contractName} already verified`);
      return true;
    } else {
      console.log(`  �  ${contractName}: ${error.message.split('\n')[0]}`);
      return false;
    }
  }
}

async function verifyGarden(gardenAddress, factoryAddress) {
  console.log(`\n=( Verifying garden ${gardenAddress}`);

  // Get factory contract
  const factory = await hre.ethers.getContractAt("GardenFactory", factoryAddress);

  // Read garden state
  const garden = await hre.ethers.getContractAt("GardenConfigurable", gardenAddress);
  const mod = await garden.data();
  const web = await garden.render();

  const webContract = await hre.ethers.getContractAt("Web", web);
  const renderer = await webContract.renderer();

  const rendererContract = await hre.ethers.getContractAt("GardenRendererConfigurable", renderer);
  const essay = await rendererContract.essayContract();

  console.log(`  Contracts: Mod=${mod.slice(0,10)}... Essay=${essay.slice(0,10)}... Renderer=${renderer.slice(0,10)}...`);

  // Find constructor args from event
  console.log(`  Searching for constructor args...`);

  const filter = factory.filters.GardenConstructorArgs(gardenAddress);
  const events = await factory.queryFilter(filter);

  if (events.length === 0) {
    console.log(`  L No GardenConstructorArgs event found (old garden?)`);
    return false;
  }

  const args = events[0].args;
  console.log(`   Found args from block ${events[0].blockNumber}`);

  // Prepare constructor arguments
  const modArgs = [
    args.gardenTitle,
    args.curatorName,
    args.curatorUrl,
    args.thankYouNames,
    args.thankYouUrls,
    args.unicodeSymbol,
    args.collectionTerm,
    args.backgroundColor,
    args.textColor
  ];

  const essayArgs = [];
  const gardenArgs = [[], web, mod];  // sculptures (empty array), render (web), data (mod)
  const rendererArgs = [gardenAddress, essay, mod];
  const webArgs = [renderer];

  // Get library addresses
  const deployments = await hre.deployments.all();
  const rendererLibraries = {
    GardenIndexConfigurable: deployments.GardenIndexConfigurable.address,
    GardenEssay: deployments.GardenEssay.address,
  };

  // Verify all contracts
  console.log(`  Starting verification...`);

  const results = [];
  results.push(await verifyContract(mod, modArgs, "Mod"));
  results.push(await verifyContract(essay, essayArgs, "Essay"));
  results.push(await verifyContract(gardenAddress, gardenArgs, "Garden"));
  results.push(await verifyContract(renderer, rendererArgs, "Renderer", rendererLibraries));
  results.push(await verifyContract(web, webArgs, "Web"));

  const success = results.filter(Boolean).length;
  console.log(`  =� Result: ${success}/5 contracts verified`);

  if (success === 5) {
    saveVerifiedGarden(hre.network.name, gardenAddress);
    const explorerBase = hre.network.name === 'mainnet'
      ? 'https://etherscan.io'
      : `https://${hre.network.name}.etherscan.io`;
    console.log(`  <� All verified! ${explorerBase}/address/${gardenAddress}#code`);
    return true;
  }

  return false;
}

async function watchForGardens(factoryAddress, startBlock) {
  console.log(`\n=@ Watching for new gardens from block ${startBlock}...`);
  console.log(`   Press Ctrl+C to stop\n`);

  const factory = await hre.ethers.getContractAt("GardenFactory", factoryAddress);

  // Set up listener for new gardens
  factory.on("GardenPlanted", async (garden, gardener, curatorName, symbol, mod, essay, renderer, web) => {
    console.log(`\n<1 New garden planted: ${garden}`);
    console.log(`   Curator: ${curatorName}`);
    console.log(`   Gardener: ${gardener}`);

    // Check if already verified
    if (isVerified(hre.network.name, garden)) {
      console.log(`   9  Already verified (skipping)`);
      return;
    }

    // Wait a bit for the block to settle
    console.log(`   Waiting 30s for block to settle...`);
    await new Promise(resolve => setTimeout(resolve, 30000));

    // Verify the garden
    try {
      await verifyGarden(garden, factoryAddress);
    } catch (error) {
      console.log(`   L Verification failed: ${error.message}`);
    }
  });

  console.log(` Listening for GardenPlanted events...`);
  console.log(`   Network: ${hre.network.name}`);
  console.log(`   Factory: ${factoryAddress}`);
}

async function verifyAllUnverified(factoryAddress) {
  console.log(`\n= Checking for unverified gardens...`);

  const factory = await hre.ethers.getContractAt("GardenFactory", factoryAddress);
  const gardenCount = await factory.gardenCount();

  console.log(`   Found ${gardenCount} gardens total`);

  let verified = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < gardenCount; i++) {
    const [gardenAddr] = await factory.garden(i);

    if (isVerified(hre.network.name, gardenAddr)) {
      skipped++;
      continue;
    }

    try {
      const success = await verifyGarden(gardenAddr, factoryAddress);
      if (success) verified++;
      else failed++;
    } catch (error) {
      console.log(`   L Error verifying ${gardenAddr}: ${error.message}`);
      failed++;
    }

    // Rate limit: Etherscan allows 5 requests/second
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log(`\n=� Summary: ${verified} verified, ${skipped} already done, ${failed} failed`);
}

async function main() {
  console.log(`\n<� Garden Verification Service`);
  console.log(`   Network: ${hre.network.name}\n`);

  if (!process.env.ETHERSCAN_API_KEY) {
    console.log(`L ETHERSCAN_API_KEY not set`);
    console.log(`   Get a free key: https://etherscan.io/myapikey`);
    process.exit(1);
  }

  // Get factory address
  const deployments = await hre.deployments.all();
  const factoryDeployment = deployments.GardenFactory;

  if (!factoryDeployment) {
    console.log(`L GardenFactory not deployed on ${hre.network.name}`);
    process.exit(1);
  }

  const factoryAddress = factoryDeployment.address;
  console.log(`   Factory: ${factoryAddress}`);

  // Check for mode argument
  const mode = process.env.MODE || 'watch';

  if (mode === 'backfill') {
    // One-time: verify all existing unverified gardens
    await verifyAllUnverified(factoryAddress);
  } else if (mode === 'watch') {
    // Continuous: watch for new gardens and verify them
    const currentBlock = await hre.ethers.provider.getBlockNumber();
    await watchForGardens(factoryAddress, currentBlock);

    // Keep the process running
    await new Promise(() => {}); // never resolves
  } else {
    console.log(`L Unknown MODE: ${mode}`);
    console.log(`   Use MODE=backfill or MODE=watch (default)`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(`\nL Fatal error: ${error.message}`);
  process.exit(1);
});
