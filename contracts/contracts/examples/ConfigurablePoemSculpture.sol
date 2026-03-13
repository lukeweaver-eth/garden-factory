// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "../Sculpture.sol";

contract ConfigurablePoemSculpture is Sculpture {
    string private _title;
    string[] private _authors;
    string[] private _lines;

    constructor(string memory title_, string[] memory authors_, string[] memory lines_) {
        _title = title_;
        _authors = authors_;
        _lines = lines_;
    }

    function title() external view returns (string memory) {
        return _title;
    }

    function authors() external view returns (string[] memory) {
        return _authors;
    }

    function addresses() external view returns (address[] memory) {
        address[] memory addrs = new address[](1);
        addrs[0] = address(this);
        return addrs;
    }

    function urls() external pure returns (string[] memory) {
        return new string[](0);
    }

    function text() external view returns (string memory) {
        string memory result = "";
        for (uint256 i = 0; i < _lines.length; i++) {
            result = string.concat(result, _lines[i]);
            if (i < _lines.length - 1) {
                result = string.concat(result, "<br>");
            }
        }
        return result;
    }
}
