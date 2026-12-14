
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

describe("ICO Smart Contract Tests", async function () {
  const { viem } = await network.create();

  const walletClients = await viem.getWalletClients();

  it("Should deploy MyToken with correct name and symbol", async function () {
    const token = await viem.deployContract("MyToken");

    assert.equal(await token.read.name(), "MyICO Token");
    assert.equal(await token.read.symbol(), "MIT");
  });

  it("Should mint 1,000,000 tokens to the owner", async function () {
    const token = await viem.deployContract("MyToken");

    const supply = await token.read.totalSupply();
    const balance = await token.read.balanceOf([
      walletClients[0].account.address,
    ]);

    assert.equal(supply, 1000000n * 10n ** 18n);
    assert.equal(balance, supply);
  });

  it("Should allow owner to mint new tokens", async function () {
    const token = await viem.deployContract("MyToken");

    await token.write.mint([
      walletClients[1].account.address,
      100n * 10n ** 18n,
    ]);

    const balance = await token.read.balanceOf([
      walletClients[1].account.address,
    ]);

    assert.equal(balance, 100n * 10n ** 18n);
  });

  it("Should deploy ICO with the correct token address", async function () {
    const token = await viem.deployContract("MyToken");
    const ico = await viem.deployContract("ICO", [token.address]);

    assert.equal(
      (await ico.read.token()).toLowerCase(),
      token.address.toLowerCase(),
    );
  });

  it("Should allow users to buy tokens with ETH", async function () {
    const token = await viem.deployContract("MyToken");
    const ico = await viem.deployContract("ICO", [token.address]);

    const amount = 500000n * 10n ** 18n;
    await token.write.transfer([ico.address, amount]);

    const buyer = walletClients[1];
    const buyerICO = await viem.getContractAt(
      "ICO",
      ico.address,
      { client: { wallet: buyer } },
    );

    await buyerICO.write.buyTokens([], {
      value: 100000000000000000n,
    });

    const buyerBalance = await token.read.balanceOf([
      buyer.account.address,
    ]);

    assert.equal(buyerBalance, 100n * 10n ** 18n);
    assert.equal(await ico.read.tokensSold(), 100n * 10n ** 18n);
    assert.equal(await ico.read.totalETHCollected(), 100000000000000000n);
  });

  it("Should reject buying tokens with zero ETH", async function () {
    const token = await viem.deployContract("MyToken");
    const ico = await viem.deployContract("ICO", [token.address]);

    await assert.rejects(async () => {
      await ico.write.buyTokens([], { value: 0n });
    });
  });

  it("Should reject buying when ICO has insufficient tokens", async function () {
    const token = await viem.deployContract("MyToken");
    const ico = await viem.deployContract("ICO", [token.address]);

    const buyer = walletClients[1];
    const buyerICO = await viem.getContractAt(
      "ICO",
      ico.address,
      { client: { wallet: buyer } },
    );

    await assert.rejects(async () => {
      await buyerICO.write.buyTokens([], {
        value: 100000000000000000n,
      });
    });
  });

  it("Should reject withdraw from non-owner", async function () {
    const token = await viem.deployContract("MyToken");
    const ico = await viem.deployContract("ICO", [token.address]);

    const buyer = walletClients[1];
    const buyerICO = await viem.getContractAt(
      "ICO",
      ico.address,
      { client: { wallet: buyer } },
    );

    await assert.rejects(async () => {
      await buyerICO.write.withdraw();
    });
  });
});
