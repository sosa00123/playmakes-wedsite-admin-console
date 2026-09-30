CREATE TABLE `shopping_bag_items` (
	`bag_id` text NOT NULL,
	`slug` text NOT NULL,
	`color` text NOT NULL,
	`size` text NOT NULL,
	`quantity` integer NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`bag_id`, `slug`, `color`, `size`)
);
