ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','company') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `purchaseOrders` ADD `qrCode` text;--> statement-breakpoint
ALTER TABLE `users` ADD `companyId` int;