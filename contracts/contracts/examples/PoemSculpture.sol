// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "../Sculpture.sol";

contract PoemSculpture is Sculpture {

    function title() external pure returns (string memory) {
        return "Digital Permanence";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Anonymous";
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        return new string[](0);
    }

    function text() external pure returns (string memory) {
        return string.concat(
            "In blocks we trust,\n",
            "In code we write,\n",
            "Forever stored,\n",
            "In Ethereum's light.\n\n",
            "No server can delete,\n",
            "No admin can erase,\n",
            "These words persist,\n",
            "In blockchain space."
        );
    }
}
