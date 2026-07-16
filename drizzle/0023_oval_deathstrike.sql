CREATE TABLE `medical_conditions` (
	`id` varchar(64) NOT NULL,
	`specialtyId` varchar(64) NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `medical_conditions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `medical_specialties` (
	`id` varchar(64) NOT NULL,
	`name` varchar(128) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `medical_specialties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `provider_specialties_conditions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`psychiatristId` int NOT NULL,
	`specialtyId` varchar(64) NOT NULL,
	`conditionIds` text NOT NULL,
	`yearsOfExperience` int,
	`isSpecialtyFocus` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `provider_specialties_conditions_id` PRIMARY KEY(`id`)
);
