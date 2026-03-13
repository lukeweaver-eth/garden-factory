// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "../Sculpture.sol";

contract TextSculpture is Sculpture {

    function title() external pure returns (string memory) {
        return "Hello World";
    }

    function authors() external pure returns (string[] memory) {
        string[] memory a = new string[](1);
        a[0] = "Garden Factory";
        return a;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        string[] memory u = new string[](1);
        u[0] = "https://factory.garden";
        return u;
    }

    function text() external pure returns (string memory) {
        return "This is my first on-chain sculpture. "
               "It will exist on Ethereum forever.";
    }
}
