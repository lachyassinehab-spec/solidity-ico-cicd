
import { network } from "hardhat";

async function main() {
  const { viem } = await network.create();

  const publicClient = await viem.getPublicClient();
  const walletClients = await viem.getWalletClients();

  const deployer = walletClients[0];

  console.log("Network Chain ID:", await publicClient.getChainId());
  console.log("Deployer:", deployer.account.address);

  console.log("\nDeploying MyToken...");
  const token = await viem.deployContract("MyToken");
  console.log("MyToken Address:", token.address);

  console.log("\nDeploying ICO...");
  const ico = await viem.deployContract("ICO", [token.address]);
  console.log("ICO Address:", ico.address);

  console.log("\nTransferring 500,000 MIT to ICO...");
  const amount = 500000n * 10n ** 18n;

  const transferHash = await token.write.transfer([
    ico.address,
    amount,
  ]);

  console.log("Transfer TX:", transferHash);

  await publicClient.waitForTransactionReceipt({
    hash: transferHash,
  });

  const balance = await token.read.balanceOf([ico.address]);

  console.log("ICO Token Balance:", balance.toString());
  console.log("ICO Balance in MIT:", Number(balance) / 1e18);

  if (balance !== amount) {
    throw new Error("ICO funding verification failed!");
  }

  console.log("\nDeployment completed successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
