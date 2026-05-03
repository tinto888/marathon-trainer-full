CREATE TABLE `workoutTrackpoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workoutId` int NOT NULL,
	`timestamp` timestamp,
	`lat` float,
	`lon` float,
	`elevation` float,
	`heartRate` int,
	`pace` float,
	`cadence` int,
	`distanceCumKm` float,
	CONSTRAINT `workoutTrackpoints_id` PRIMARY KEY(`id`)
);
