
import { network } from "hardhat";

async function main() {
  const { viem } = await network.create();
  const walletClients = await viem.getWalletClients();

  const deployer = walletClients[0];

  console.log("Deploying contracts...");
  console.log("Deployer:", deployer.account.address);

  // 1. Deploy MyToken
  const token = await viem.deployContract("MyToken");

  console.log("MyToken deployed at:", token.address);

  // 2. Deploy ICO
  const ico = await viem.deployContract("ICO", [token.address]);

  console.log("ICO deployed at:", ico.address);

  // 3. Transfer 500,000 MIT tokens to ICO
  const amount = 500000n * 10n ** 18n;

  await token.write.transfer([ico.address, amount]);

  console.log("500,000 MIT transferred to ICO");

  // 4. Verify ICO token balance
  const balance = await token.read.balanceOf([ico.address]);

  console.log("ICO token balance:", balance.toString());
  console.log("Deployment completed successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
