CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredUserId` int NOT NULL,
	`referralFeeKes` decimal(10,2) DEFAULT '500.00',
	`referralFeeUsd` decimal(10,2) DEFAULT '3.50',
	`status` enum('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
	`appointmentId` int,
	`referralCode` varchar(32),
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`),
	CONSTRAINT `referrals_referralCode_unique` UNIQUE(`referralCode`)
);
