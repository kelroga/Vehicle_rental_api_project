CREATE DATABASE IF NOT EXISTS vehicle_rental_db CHARACTER SET utf8mb4;
USE vehicle_rental_db;

CREATE TABLE `users` (
  `UserID` int(11) NOT NULL AUTO_INCREMENT,
  `FullName` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Role` enum('Customer','Admin') NOT NULL DEFAULT 'Customer',
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `UQ_Users_Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE `vehicles` (
  `VehicleID` int(11) NOT NULL AUTO_INCREMENT,
  `VehicleType` varchar(50) NOT NULL,
  `Brand` varchar(50) NOT NULL,
  `Model` varchar(50) NOT NULL,
  `PlateNumber` varchar(20) NOT NULL,
  `DailyRate` decimal(10,2) NOT NULL,
  `AvailabilityStatus` enum('Available','Unavailable') NOT NULL DEFAULT 'Available',
  PRIMARY KEY (`VehicleID`),
  UNIQUE KEY `UQ_Vehicles_PlateNumber` (`PlateNumber`),
  CONSTRAINT `CHK_Vehicles_DailyRate` CHECK (`DailyRate` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE `rental_requests` (
  `RentalID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `VehicleID` int(11) NOT NULL,
  `StartDate` date NOT NULL,
  `EndDate` date NOT NULL,
  `TotalCost` decimal(10,2) NOT NULL,
  `RequestStatus` enum('Pending','Approved','Rejected','Completed') NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`RentalID`),
  KEY `IDX_RentalRequests_Vehicle_Dates` (`VehicleID`,`StartDate`,`EndDate`),
  KEY `FK_RentalRequests_Users` (`UserID`),
  CONSTRAINT `FK_RentalRequests_Users` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON UPDATE CASCADE,
  CONSTRAINT `FK_RentalRequests_Vehicles` FOREIGN KEY (`VehicleID`) REFERENCES `vehicles` (`VehicleID`) ON UPDATE CASCADE,
  CONSTRAINT `CHK_RentalRequests_TotalCost` CHECK (`TotalCost` >= 0),
  CONSTRAINT `CHK_RentalRequests_Dates` CHECK (`EndDate` > `StartDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
