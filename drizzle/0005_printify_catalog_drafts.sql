CREATE TABLE `printify_catalog_drafts` (
	`shop_id` text NOT NULL,
	`product_id` text NOT NULL,
	`title` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`imported_at` text NOT NULL,
	`reviewed_by` text,
	`reviewed_at` text,
	PRIMARY KEY(`shop_id`, `product_id`)
);
--> statement-breakpoint
CREATE TABLE `printify_import_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`shop_id` text NOT NULL,
	`page` integer NOT NULL,
	`status` text NOT NULL,
	`actor` text NOT NULL,
	`product_count` integer DEFAULT 0 NOT NULL,
	`next_page` integer,
	`started_at` text NOT NULL,
	`completed_at` text
);
