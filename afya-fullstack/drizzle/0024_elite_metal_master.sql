CREATE TABLE `notification_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`recipientType` enum('patient','provider','management') NOT NULL,
	`channel` enum('email','whatsapp','sms') NOT NULL,
	`eventType` varchar(64) NOT NULL,
	`subject` varchar(512),
	`body` text,
	`recipientContact` varchar(320),
	`status` enum('pending','sent','failed','delivered') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`metadata` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notification_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notification_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`emailEnabled` boolean NOT NULL DEFAULT true,
	`whatsappEnabled` boolean NOT NULL DEFAULT true,
	`smsEnabled` boolean NOT NULL DEFAULT false,
	`appointmentBooked` boolean NOT NULL DEFAULT true,
	`appointmentCancelled` boolean NOT NULL DEFAULT true,
	`appointmentReminder` boolean NOT NULL DEFAULT true,
	`paymentReceived` boolean NOT NULL DEFAULT true,
	`paymentFailed` boolean NOT NULL DEFAULT true,
	`accountUpdates` boolean NOT NULL DEFAULT true,
	`promotions` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notification_preferences_id` PRIMARY KEY(`id`)
);
