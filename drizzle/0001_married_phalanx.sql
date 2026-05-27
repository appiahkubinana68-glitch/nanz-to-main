CREATE TABLE `newsletter_subscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`confirmed` boolean NOT NULL DEFAULT false,
	`subscribedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsletter_subscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletter_subscribers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`animeId` int NOT NULL,
	`animeTitle` text,
	`source` varchar(16) NOT NULL DEFAULT 'anilist',
	`score` float NOT NULL,
	`reviewText` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_user_anime_review` UNIQUE(`userId`,`animeId`)
);
--> statement-breakpoint
CREATE TABLE `user_anime_lists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`animeId` int NOT NULL,
	`animeTitle` text NOT NULL,
	`animeCover` text,
	`source` varchar(16) NOT NULL DEFAULT 'anilist',
	`listType` enum('watchlist','favorites','plan_to_watch','completed','dropped') NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_anime_lists_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_user_anime_list` UNIQUE(`userId`,`animeId`,`listType`)
);
--> statement-breakpoint
CREATE TABLE `watch_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`animeId` int NOT NULL,
	`animeTitle` text NOT NULL,
	`animeCover` text,
	`source` varchar(16) NOT NULL DEFAULT 'anilist',
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `watch_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `review_anime_idx` ON `reviews` (`animeId`);--> statement-breakpoint
CREATE INDEX `review_user_idx` ON `reviews` (`userId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `user_anime_lists` (`userId`);--> statement-breakpoint
CREATE INDEX `history_user_idx` ON `watch_history` (`userId`);