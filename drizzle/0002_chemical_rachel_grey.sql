ALTER TABLE `newsletter_subscribers` ADD `confirmation_status` text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `newsletter_subscribers` ADD `confirmation_error` text;