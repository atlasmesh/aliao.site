// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title ArcToken
/// @notice A simple fixed-supply ERC-20 token for Arc.
/// @dev The complete supply is minted once to the deploying address.
contract ArcToken is ERC20 {
    error InitialSupplyMustBePositive();

    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply_
    ) ERC20(name_, symbol_) {
        if (initialSupply_ == 0) revert InitialSupplyMustBePositive();
        _mint(msg.sender, initialSupply_);
    }
}
