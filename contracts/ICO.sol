// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract ICO is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public token;
    uint256 public tokenPrice = 1000;
    uint256 public tokensSold;
    uint256 public totalETHCollected;

    event TokensPurchased(
        address indexed buyer,
        uint256 ethPaid,
        uint256 tokensReceived
    );

    constructor(address _tokenAddress) Ownable(msg.sender) {
        require(_tokenAddress != address(0), "Invalid token address");
        token = IERC20(_tokenAddress);
    }

    function buyTokens() external payable nonReentrant {
        require(msg.value > 0, "Send ETH to buy tokens");

        uint256 tokenAmount = msg.value * tokenPrice;

        require(
            token.balanceOf(address(this)) >= tokenAmount,
            "Not enough tokens available"
        );

        token.safeTransfer(msg.sender, tokenAmount);

        tokensSold += tokenAmount;
        totalETHCollected += msg.value;

        emit TokensPurchased(msg.sender, msg.value, tokenAmount);
    }

    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No ETH to withdraw");

        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "ETH transfer failed");
    }

    function availableTokens() external view returns (uint256) {
        return token.balanceOf(address(this));
    }
}