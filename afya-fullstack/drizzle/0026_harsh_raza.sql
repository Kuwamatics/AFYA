CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('first_appointment','five_appointments','ten_appointments','first_review','five_reviews','first_referral','five_referrals','perfect_rating','popular_provider','trusted_provider','wellness_champion','community_helper') NOT NULL,
	`title` varchar(128) NOT NULL,
	`description` text,
	`badgeUrl` text,
	`earnedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `blog_comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`postId` int NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`approved` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `blog_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `blog_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`excerpt` text,
	`authorId` int NOT NULL,
	`tags` text,
	`published` boolean DEFAULT false,
	`publishedAt` timestamp,
	`viewCount` int DEFAULT 0,
	`featuredImageUrl` text,
	`category` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `blog_posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `blog_posts_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `referral_rewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalEarned` decimal(12,2) DEFAULT '0.00',
	`totalEarnedUsd` decimal(12,2) DEFAULT '0.00',
	`totalReferred` int DEFAULT 0,
	`totalCompleted` int DEFAULT 0,
	`claimedRewards` decimal(12,2) DEFAULT '0.00',
	`claimedRewardsUsd` decimal(12,2) DEFAULT '0.00',
	`pendingRewards` decimal(12,2) DEFAULT '0.00',
	`pendingRewardsUsd` decimal(12,2) DEFAULT '0.00',
	`lastClaimedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `referral_rewards_id` PRIMARY KEY(`id`)
);
