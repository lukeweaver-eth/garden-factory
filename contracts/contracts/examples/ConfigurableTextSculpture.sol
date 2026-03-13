// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "../Sculpture.sol";

contract ConfigurableTextSculpture is Sculpture {
    string private _title;
    string[] private _authors;
    string private _text;

    constructor(string memory title_, string[] memory authors_, string memory text_) {
        _title = title_;
        _authors = authors_;
        _text = text_;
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
        return _text;
    }
}
