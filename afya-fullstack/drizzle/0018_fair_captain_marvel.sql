CREATE TABLE `favorite_providers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`patientId` int NOT NULL,
	`psychiatristId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorite_providers_id` PRIMARY KEY(`id`)
);
