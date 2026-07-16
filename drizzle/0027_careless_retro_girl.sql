CREATE TABLE `pharmacy_inventory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pharmacyId` int NOT NULL,
	`medicationName` varchar(255) NOT NULL,
	`strength` varchar(100),
	`form` varchar(50),
	`manufacturer` varchar(255),
	`batchNumber` varchar(100),
	`quantityInStock` int DEFAULT 0,
	`reorderLevel` int DEFAULT 10,
	`costPrice` decimal(10,2),
	`sellingPrice` decimal(10,2) NOT NULL,
	`expiryDate` timestamp,
	`lastRestockedDate` timestamp,
	`isAvailable` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pharmacy_inventory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pharmacy_locations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pharmacyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text NOT NULL,
	`county` varchar(100) NOT NULL,
	`subCounty` varchar(100) NOT NULL,
	`ward` varchar(100),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`operatingHours` text,
	`phone` varchar(32),
	`email` varchar(320),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pharmacy_locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pharmacy_prescriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prescriptionId` int NOT NULL,
	`pharmacyId` int NOT NULL,
	`patientId` int NOT NULL,
	`sentBy` int NOT NULL,
	`sentAt` timestamp DEFAULT (now()),
	`status` enum('pending','received','preparing','ready','dispensed','cancelled') DEFAULT 'pending',
	`fulfillmentMethod` enum('pickup','delivery') DEFAULT 'pickup',
	`deliveryAddress` text,
	`estimatedReadyDate` timestamp,
	`actualReadyDate` timestamp,
	`dispensedDate` timestamp,
	`totalCost` decimal(10,2),
	`paymentStatus` enum('pending','paid','partial','failed') DEFAULT 'pending',
	`paymentMethod` varchar(50),
	`pharmacyNotes` text,
	`patientNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pharmacy_prescriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pharmacy_staff` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pharmacyId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('pharmacist','technician','manager','owner') NOT NULL,
	`licenseNumber` varchar(100),
	`licenseExpiryDate` timestamp,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pharmacy_staff_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prescription_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pharmacyPrescriptionId` int NOT NULL,
	`previousStatus` varchar(50),
	`newStatus` varchar(50) NOT NULL,
	`changedBy` int NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prescription_history_id` PRIMARY KEY(`id`)
);
