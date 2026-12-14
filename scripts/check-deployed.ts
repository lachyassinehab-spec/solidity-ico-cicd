import { network } from "hardhat";

async function main() {
  const { viem } = await network.create();

  const token = await viem.getContractAt(
    "MyToken",
    "0x637bcb7074ad5644b55006b99938b5ec5de97d31"
  );

  const ico = await viem.getContractAt(
    "ICO",
    "0xdbb2971f4927771ed23f1024c729180407407a60"
  );

  const balance = await token.read.balanceOf([ico.address]);
  const supply = await token.read.totalSupply();

  console.log("Total Supply:", supply.toString());
  console.log("ICO Balance:", balance.toString());
  console.log("ICO Balance in MIT:", Number(balance) / 1e18);
}

main().catch(console.error);