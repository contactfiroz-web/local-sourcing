ALTER TABLE `employer_profiles` ADD `phoneVerified` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `employer_profiles` ADD `contactEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `employer_profiles` ADD `emailVerified` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `employer_profiles` ADD `languages` varchar(500);--> statement-breakpoint
ALTER TABLE `seeker_profiles` ADD `phone` varchar(30);--> statement-breakpoint
ALTER TABLE `seeker_profiles` ADD `phoneVerified` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `seeker_profiles` ADD `contactEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `seeker_profiles` ADD `emailVerified` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `seeker_profiles` ADD `languages` varchar(500);