CREATE TABLE `chatMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `races` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(256) NOT NULL,
	`raceDate` timestamp NOT NULL,
	`distance` float NOT NULL,
	`location` varchar(256),
	`targetTime` varchar(16),
	`isParticipating` boolean DEFAULT true,
	`actualTime` varchar(16),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `races_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trainingPlans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(256) NOT NULL,
	`raceId` int,
	`planData` json NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `trainingPlans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`workoutType` enum('running','cycling','swimming','strength','yoga','walking','other') NOT NULL,
	`workoutDate` timestamp NOT NULL,
	`distanceKm` float,
	`durationMin` float NOT NULL,
	`avgPace` varchar(16),
	`avgHeartRate` int,
	`calories` int,
	`elevationGain` float,
	`notes` text,
	`isPublic` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workouts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatarEmoji` varchar(16) DEFAULT '🏃';--> statement-breakpoint
ALTER TABLE `users` ADD `avatarColor` varchar(16) DEFAULT '#06b6d4';--> statement-breakpoint
ALTER TABLE `users` ADD `height` float;--> statement-breakpoint
ALTER TABLE `users` ADD `weight` float;--> statement-breakpoint
ALTER TABLE `users` ADD `currentPace` varchar(16);--> statement-breakpoint
ALTER TABLE `users` ADD `maxDistance` float;--> statement-breakpoint
ALTER TABLE `users` ADD `onboardingCompleted` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `users` ADD `trainingLevel` enum('beginner','intermediate','advanced');--> statement-breakpoint
ALTER TABLE `users` ADD `targetRaceId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `targetFinishTime` varchar(16);--> statement-breakpoint
ALTER TABLE `users` ADD `weeklyGoalKm` float;