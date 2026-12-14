import { network } from "hardhat";

async function main() {
  const { viem } = await network.create();

  const publicClient = await viem.getPublicClient();
  const walletClients = await viem.getWalletClients();

  console.log("Connected to Sepolia!");
  console.log("Chain ID:", await publicClient.getChainId());
  console.log("Wallet:", walletClients[0].account.address);
  console.log(
    "Balance:",
    await publicClient.getBalance({
      address: walletClients[0].account.address,
    }),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});