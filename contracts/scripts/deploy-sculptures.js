const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying sculptures with account:", deployer.address);

  const gardenAddr = "0x9e3F0eF42f0A1c2A4Ce5F32ead778936759E5851";

  console.log("\n=== Deploying Sculptures ===\n");

  // Deploy TextSculpture
  console.log("Deploying TextSculpture...");
  const TextSculpture = await hre.ethers.getContractFactory("TextSculpture");
  const textSculpture = await TextSculpture.deploy();
  await textSculpture.waitForDeployment();
  const textAddr = await textSculpture.getAddress();
  console.log("✅ TextSculpture deployed:", textAddr);

  // Deploy PoemSculpture
  console.log("Deploying PoemSculpture...");
  const PoemSculpture = await hre.ethers.getContractFactory("PoemSculpture");
  const poemSculpture = await PoemSculpture.deploy();
  await poemSculpture.waitForDeployment();
  const poemAddr = await poemSculpture.getAddress();
  console.log("✅ PoemSculpture deployed:", poemAddr);

  console.log("\n=== Adding Sculptures to Garden ===\n");

  // Add sculptures to garden
  const garden = await hre.ethers.getContractAt("GardenConfigurable", gardenAddr);
  const currentSculptures = await garden.getSculptures();

  console.log("Current sculptures:", currentSculptures.length);
  console.log("Adding TextSculpture and PoemSculpture...");

  const tx = await garden.setSculptures([...currentSculptures, textAddr, poemAddr]);
  console.log("Transaction sent:", tx.hash);
  await tx.wait();

  console.log("\n✅ Sculptures Added!\n");
  console.log("View on factory.garden:");
  console.log(`https://factory.garden/${gardenAddr}`);
  console.log("\nOnce essay.garden is deployed:");
  console.log("https://essay.garden");
  console.log("\n=== Sculpture Addresses ===");
  console.log("TextSculpture:", textAddr);
  console.log("PoemSculpture:", poemAddr);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
