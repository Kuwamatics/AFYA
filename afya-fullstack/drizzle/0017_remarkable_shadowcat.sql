ALTER TABLE `appointments` ADD `originalScheduledAt` timestamp;--> statement-breakpoint
ALTER TABLE `appointments` ADD `rescheduleCount` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `appointments` ADD `lastRescheduleAt` timestamp;