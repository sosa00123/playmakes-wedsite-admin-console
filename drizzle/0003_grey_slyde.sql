CREATE TABLE `newsletter_broadcasts` (
	`id` text PRIMARY KEY NOT NULL,
	`admin_email` text NOT NULL,
	`subject` text NOT NULL,
	`message` text NOT NULL,
	`recipient_count` integer DEFAULT 0 NOT NULL,
	`sent_count` integer DEFAULT 0 NOT NULL,
	`failed_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'sending' NOT NULL,
	`created_at` text NOT NULL,
	`completed_at` text,
	`error` text
);
--> statement-breakpoint
CREATE TABLE `newsletter_unsubscribes` (
	`subscriber_id` text PRIMARY KEY NOT NULL,
	`unsubscribed_at` text NOT NULL
);
