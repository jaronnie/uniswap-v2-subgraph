// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockSOL is ERC20 {
    constructor() ERC20("Wrapped SOL", "SOL") {
        _mint(msg.sender, 1_000_000_000 * 10**18); // 1 billion tokens
    }

    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}
