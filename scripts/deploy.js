const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying ArtAuction contract...");

  const ArtAuction = await ethers.getContractFactory("ArtAuction");
  const artAuction = await ArtAuction.deploy();

  await artAuction.waitForDeployment();

  const address = await artAuction.getAddress();
  console.log("ArtAuction deployed to:", address);
  
  // Save contract address and ABI to frontend
  const fs = require("fs");
  const path = require("path");
  const contractsDir = path.join(__dirname, "../frontend/src/contracts");

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify({ ArtAuction: address }, undefined, 2)
  );

  const ArtAuctionArtifact = await artifacts.readArtifact("ArtAuction");

  fs.writeFileSync(
    path.join(contractsDir, "ArtAuction.json"),
    JSON.stringify(ArtAuctionArtifact, null, 2)
  );

  console.log("Contract artifacts saved to frontend");
  console.log("Contract address:", address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
