// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CarRental {
    mapping(address => string) public bookings;

    event CarBooked(
        address indexed renter,
        string carType,
        uint256 pickUpDate,
        uint256 dropOffDate,
        uint256 pricePaid
    );

    function _getCarPrice(string memory carType) internal pure returns (uint256) {
        bytes32 carHash = keccak256(bytes(carType));

        if (carHash == keccak256(bytes("Swift"))) return 0.0088 ether;
        if (carHash == keccak256(bytes("Creta"))) return 0.014 ether;
        if (carHash == keccak256(bytes("Thar"))) return 0.026 ether;
        if (carHash == keccak256(bytes("Innova Hycross"))) return 0.032 ether;
        if (carHash == keccak256(bytes("Nexon"))) return 0.012 ether;
        if (carHash == keccak256(bytes("City"))) return 0.0112 ether;

        revert("Invalid car type");
    }

    function _containsWeekend(uint256 pickUpDate, uint256 dropOffDate) internal pure returns (bool) {
        uint256 currentDate = pickUpDate;

        while (currentDate < dropOffDate) {
            uint256 dayIndex = ((currentDate / 1 days) + 4) % 7;
            if (dayIndex == 0 || dayIndex == 6) {
                return true;
            }

            currentDate += 1 days;
        }

        return false;
    }

    function _calculateTotalPrice(
        string memory carType,
        uint256 pickUpDate,
        uint256 dropOffDate
    ) internal pure returns (uint256) {
        uint256 rentalDays = (dropOffDate - pickUpDate) / 1 days;
        require(rentalDays > 0, "Invalid date range");

        uint256 basePrice = _getCarPrice(carType) * rentalDays;
        uint256 totalPrice = basePrice;

        if (_containsWeekend(pickUpDate, dropOffDate)) {
            totalPrice = (totalPrice * 110) / 100;
        }

        if (rentalDays > 5) {
            totalPrice = (totalPrice * 95) / 100;
        }

        return totalPrice;
    }

    function bookCar(
        string memory carType,
        uint256 pickUpDate,
        uint256 dropOffDate
    ) external payable {
        require(bytes(carType).length > 0, "Missing car type");
        require(pickUpDate > 0, "Missing pick-up date");
        require(dropOffDate > pickUpDate, "Invalid date range");
        require(msg.value > 0, "Payment required");

        uint256 price = _calculateTotalPrice(carType, pickUpDate, dropOffDate);
        require(msg.value >= price, "Not enough ETH");

        bookings[msg.sender] = carType;

        emit CarBooked(msg.sender, carType, pickUpDate, dropOffDate, msg.value);
    }
}
