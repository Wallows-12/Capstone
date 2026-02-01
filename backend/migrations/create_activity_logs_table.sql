-- Create activity logs table for audit trail
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `actor_id` int(11) NOT NULL,
  `actor_role` varchar(50) NOT NULL,
  `action` varchar(50) NOT NULL COMMENT 'created, updated, deleted, enrolled, submitted, graded',
  `entity_type` varchar(50) NOT NULL COMMENT 'user, subject, material, output, quiz, enrollment',
  `entity_id` int(11),
  `entity_name` varchar(255),
  `description` text,
  `related_user_id` int(11),
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `actor_id` (`actor_id`),
  KEY `created_at` (`created_at`),
  KEY `entity_type` (`entity_type`),
  KEY `action` (`action`),
  FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
