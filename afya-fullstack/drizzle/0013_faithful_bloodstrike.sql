CREATE TABLE `treatment_plan_goals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`treatmentPlanId` int NOT NULL,
	`goalType` enum('short_term','long_term') NOT NULL,
	`goal` text NOT NULL,
	`targetDate` timestamp,
	`status` enum('not_started','in_progress','completed','on_hold') NOT NULL DEFAULT 'not_started',
	`progress` int DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `treatment_plan_goals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `treatment_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`appointmentId` int NOT NULL,
	`psychiatristId` int NOT NULL,
	`patientId` int NOT NULL,
	`diagnosis` text,
	`treatmentApproach` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `treatment_plans_id` PRIMARY KEY(`id`)
);
