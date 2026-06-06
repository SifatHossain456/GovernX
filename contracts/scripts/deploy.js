const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying GovernX DAO with:", deployer.address);

  // 1. Deploy governance token
  const GovToken = await hre.ethers.getContractFactory("GovToken");
  const token = await GovToken.deploy();
  await token.waitForDeployment();
  const tokenAddr = await token.getAddress();
  console.log("GovToken deployed:", tokenAddr);

  // 2. Delegate deployer's votes to themselves
  //    Without this, deployer has tokens but 0 voting power
  const delegateTx = await token.delegate(deployer.address);
  await delegateTx.wait();
  console.log("Deployer delegated votes to self");

  // 3. Deploy timelock with 10-second delay (for demo; use 48h+ in production)
  //    proposers and executors start empty — Governor will be granted roles after deploy
  const GovernXTimelock = await hre.ethers.getContractFactory("GovernXTimelock");
  const timelock = await GovernXTimelock.deploy(
    10,              // minDelay: 10 seconds (demo)
    [],              // proposers: empty initially
    [hre.ethers.ZeroAddress], // executors: anyone can execute
    deployer.address // admin: deployer (will be renounced)
  );
  await timelock.waitForDeployment();
  const timelockAddr = await timelock.getAddress();
  console.log("GovernXTimelock deployed:", timelockAddr);

  // 4. Deploy Governor
  const GovernX = await hre.ethers.getContractFactory("GovernX");
  const governor = await GovernX.deploy(tokenAddr, timelockAddr);
  await governor.waitForDeployment();
  const governorAddr = await governor.getAddress();
  console.log("GovernX Governor deployed:", governorAddr);

  // 5. Grant Governor the PROPOSER and CANCELLER roles on Timelock
  //    Only the Governor should be able to schedule timelock transactions
  const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
  const CANCELLER_ROLE = await timelock.CANCELLER_ROLE();
  await (await timelock.grantRole(PROPOSER_ROLE, governorAddr)).wait();
  await (await timelock.grantRole(CANCELLER_ROLE, governorAddr)).wait();
  console.log("Granted PROPOSER + CANCELLER roles to Governor");

  // 6. Renounce admin role from deployer → fully decentralized
  //    WARNING: After this, no one can change Timelock settings.
  //    Skipping for demo to allow re-configuration during testing.
  // const ADMIN_ROLE = await timelock.DEFAULT_ADMIN_ROLE();
  // await (await timelock.renounceRole(ADMIN_ROLE, deployer.address)).wait();

  console.log("\n✅ GovernX DAO deployed!");
  console.log("─".repeat(50));
  console.log("GovToken:        ", tokenAddr);
  console.log("GovernXTimelock: ", timelockAddr);
  console.log("GovernX Governor:", governorAddr);
  console.log("\n--- Paste into src/lib/contracts.ts ---");
  console.log(`export const GOV_TOKEN_ADDRESS   = "${tokenAddr}" as \`0x\${string}\`;`);
  console.log(`export const TIMELOCK_ADDRESS     = "${timelockAddr}" as \`0x\${string}\`;`);
  console.log(`export const GOVERNOR_ADDRESS     = "${governorAddr}" as \`0x\${string}\`;`);
}

main().catch(e => { console.error(e); process.exit(1); });
