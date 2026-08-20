CREATE TABLE `tryon_usage` (
	`scope` text NOT NULL,
	`period` text NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`scope`, `period`)
);
