-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 27, 2026 at 04:10 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `virtuals_db`
--
CREATE DATABASE IF NOT EXISTS `virtuals_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `virtuals_db`;

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `actor_id` int(11) NOT NULL,
  `actor_role` varchar(50) NOT NULL,
  `action` varchar(50) NOT NULL COMMENT 'created, updated, deleted, enrolled, submitted, graded',
  `entity_type` varchar(50) NOT NULL COMMENT 'user, subject, material, output, quiz, enrollment',
  `entity_id` int(11) DEFAULT NULL,
  `entity_name` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `related_user_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `actor_id`, `actor_role`, `action`, `entity_type`, `entity_id`, `entity_name`, `description`, `related_user_id`, `created_at`, `updated_at`) VALUES
(1, 1, 'admin', 'deleted', 'user', 39, 'User 39', 'Deleted user account', NULL, '2026-01-27 14:57:03', '2026-01-27 14:57:03'),
(2, 1, 'admin', 'deleted', 'user', 36, 'User 36', 'Deleted user account', NULL, '2026-01-27 15:02:11', '2026-01-27 15:02:11'),
(3, 1, 'admin', 'deleted', 'user', 35, 'Aria Ramos', 'Deleted user Aria Ramos (aria.ramos@student.example.com)', NULL, '2026-01-27 15:08:01', '2026-01-27 15:08:01');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `level` varchar(16) NOT NULL DEFAULT 'SHS'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `name`, `level`) VALUES
(1, 'Grade 7', 'JHS'),
(2, 'Grade 8', 'JHS'),
(3, 'Grade 9', 'JHS'),
(4, 'Grade 10', 'JHS'),
(5, 'Grade 11 - Academic - General', 'SHS'),
(6, 'Grade 12 - Academic - General', 'SHS'),
(7, 'Grade 11 - STEM', 'SHS'),
(8, 'Grade 12 - STEM', 'SHS'),
(9, 'Grade 11 - ABM', 'SHS'),
(10, 'Grade 12 - ABM', 'SHS'),
(11, 'Grade 11 - HUMSS', 'SHS'),
(12, 'Grade 12 - HUMSS', 'SHS'),
(13, 'Grade 11 - TVL', 'SHS'),
(14, 'Grade 12 - TVL', 'SHS');

-- --------------------------------------------------------

--
-- Table structure for table `materials`
--

CREATE TABLE `materials` (
  `id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `type` enum('material','activity') DEFAULT 'material',
  `description` text DEFAULT NULL,
  `file_url` varchar(500) DEFAULT NULL,
  `uploaded_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `outputs`
--

CREATE TABLE `outputs` (
  `id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `material_id` int(11) DEFAULT NULL,
  `student_id` int(11) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `file_url` varchar(500) DEFAULT NULL,
  `status` enum('pending','submitted','graded') DEFAULT 'pending',
  `grade` decimal(5,2) DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT NULL,
  `graded_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `output_comments`
--

CREATE TABLE `output_comments` (
  `id` int(11) NOT NULL,
  `output_id` int(11) NOT NULL,
  `commented_by` int(11) NOT NULL,
  `comment_text` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `course_id` int(11) NOT NULL,
  `createdAt` datetime DEFAULT current_timestamp(),
  `updatedAt` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subjects`
--

INSERT INTO `subjects` (`id`, `title`, `description`, `course_id`, `createdAt`, `updatedAt`) VALUES
(1, 'Mathematics 7', 'Basic Mathematics for Grade 7', 1, '2026-01-27 21:29:15', '2026-01-27 21:29:15'),
(2, 'English 7', 'English Language for Grade 7', 1, '2026-01-27 21:29:15', '2026-01-27 21:29:15'),
(3, 'Science 7', 'General Science for Grade 7', 1, '2026-01-27 21:29:15', '2026-01-27 21:29:15'),
(4, 'General Mathematics', 'Mathematics for Senior High', 7, '2026-01-27 21:29:15', '2026-01-27 21:29:15'),
(5, 'General Physics', 'Physics for STEM students', 7, '2026-01-27 21:29:15', '2026-01-27 21:29:15'),
(6, 'General Chemistry', 'Chemistry for STEM students', 7, '2026-01-27 21:29:15', '2026-01-27 21:29:15');

-- --------------------------------------------------------

--
-- Table structure for table `subject_students`
--

CREATE TABLE `subject_students` (
  `id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `enrolled_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subject_students`
--

INSERT INTO `subject_students` (`id`, `subject_id`, `student_id`, `enrolled_at`) VALUES
(1, 1, 12, '2026-01-27 21:29:15'),
(2, 2, 12, '2026-01-27 21:29:15'),
(3, 3, 12, '2026-01-27 21:29:15'),
(4, 1, 13, '2026-01-27 21:29:15'),
(5, 2, 13, '2026-01-27 21:29:15'),
(6, 3, 13, '2026-01-27 21:29:15'),
(7, 4, 24, '2026-01-27 21:29:15'),
(8, 5, 24, '2026-01-27 21:29:15'),
(9, 6, 24, '2026-01-27 21:29:15'),
(10, 4, 25, '2026-01-27 21:29:15'),
(11, 5, 25, '2026-01-27 21:29:15'),
(12, 6, 25, '2026-01-27 21:29:15');

-- --------------------------------------------------------

--
-- Table structure for table `subject_teachers`
--

CREATE TABLE `subject_teachers` (
  `id` int(11) NOT NULL,
  `subjectId` int(11) DEFAULT NULL,
  `teacherId` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subject_teachers`
--

INSERT INTO `subject_teachers` (`id`, `subjectId`, `teacherId`) VALUES
(1, 1, 2),
(2, 2, 2),
(3, 3, 2),
(4, 4, 3),
(5, 5, 3),
(6, 6, 3);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('learner','teacher','admin') DEFAULT 'learner',
  `level` varchar(10) DEFAULT NULL,
  `course_id` int(11) DEFAULT NULL,
  `lrn` varchar(50) DEFAULT NULL,
  `firstName` varchar(100) DEFAULT NULL,
  `middleName` varchar(100) DEFAULT NULL,
  `lastName` varchar(100) DEFAULT NULL,
  `birthday` date DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `parentName` varchar(150) DEFAULT NULL,
  `parentPhone` varchar(30) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `level`, `course_id`, `lrn`, `firstName`, `middleName`, `lastName`, `birthday`, `gender`, `phone`, `address`, `parentName`, `parentPhone`) VALUES
(1, 'Admin User', 'admin@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'admin', NULL, NULL, NULL, 'Admin', '', 'User', NULL, NULL, NULL, '', '', ''),
(2, 'Ana Lopez', 'ana.lopez@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Ana', '', 'Lopez', NULL, 'Female', NULL, '', '', ''),
(3, 'Mark Reyes', 'mark.reyes@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Mark', '', 'Reyes', NULL, 'Male', NULL, '', '', ''),
(4, 'Grace Santos', 'grace.santos@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Grace', '', 'Santos', NULL, 'Female', NULL, '', '', ''),
(5, 'Miguel Cruz', 'miguel.cruz@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Miguel', '', 'Cruz', NULL, 'Male', NULL, '', '', ''),
(6, 'Liza Ramirez', 'liza.ramirez@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Liza', '', 'Ramirez', NULL, 'Female', NULL, '', '', ''),
(7, 'Fernando dela Rosa', 'fernando.delarosa@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Fernando', '', 'dela Rosa', NULL, 'Male', NULL, '', '', ''),
(8, 'Paula Garcia', 'paula.garcia@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Paula', '', 'Garcia', NULL, 'Female', NULL, '', '', ''),
(9, 'Ramon Bautista', 'ramon.bautista@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Ramon', '', 'Bautista', NULL, 'Male', NULL, '', '', ''),
(10, 'Karen Mendoza', 'karen.mendoza@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Karen', '', 'Mendoza', NULL, 'Female', NULL, '', '', ''),
(11, 'Jose Villanueva', 'jose.villanueva@example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'teacher', NULL, NULL, NULL, 'Jose', '', 'Villanueva', NULL, 'Male', NULL, '', '', ''),
(12, 'Miguel Santos', 'miguel.santos@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 1, '2024000001', 'Miguel', '', 'Santos', '2012-01-15', 'Male', NULL, '', 'Jose Santos', '09171234567'),
(13, 'Ella Cruz', 'ella.cruz@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 1, '2024000002', 'Ella', '', 'Cruz', '2012-02-20', 'Female', NULL, '', 'Maria Cruz', '09171234568'),
(14, 'Daniel Reyes', 'daniel.reyes@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 2, '2024000003', 'Daniel', '', 'Reyes', '2011-03-10', 'Male', NULL, '', 'Liza Reyes', '09171234569'),
(15, 'Sofia Lopez', 'sofia.lopez@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 2, '2024000004', 'Sofia', '', 'Lopez', '2011-04-18', 'Female', NULL, '', 'Carlos Lopez', '09171234570'),
(16, 'Joshua Martinez', 'joshua.martinez@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 3, '2024000005', 'Joshua', '', 'Martinez', '2010-05-05', 'Male', NULL, '', 'Ana Martinez', '09171234571'),
(17, 'Ariana dela Cruz', 'ariana.delacruz@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 3, '2024000006', 'Ariana', '', 'Dela Cruz', '2010-06-12', 'Female', NULL, '', 'Miguel dela Cruz', '09171234572'),
(18, 'Ethan Garcia', 'ethan.garcia@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 4, '2024000007', 'Ethan', '', 'Garcia', '2009-07-22', 'Male', NULL, '', 'Rosa Garcia', '09171234573'),
(19, 'Maya Fernandez', 'maya.fernandez@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'JHS', 4, '2024000008', 'Maya', '', 'Fernandez', '2009-08-30', 'Female', NULL, '', 'Luis Fernandez', '09171234574'),
(20, 'Carlos Bautista', 'carlos.bautista@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 5, '2024000009', 'Carlos', '', 'Bautista', '2007-09-10', 'Male', NULL, '', 'Ramon Bautista', '09171234575'),
(21, 'Isabella Mendoza', 'isabella.mendoza@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 5, '2024000010', 'Isabella', '', 'Mendoza', '2007-10-02', 'Female', NULL, '', 'Karen Mendoza', '09171234576'),
(22, 'Luca Villanueva', 'luca.villanueva@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 6, '2024000011', 'Luca', '', 'Villanueva', '2007-11-11', 'Male', NULL, '', 'Jose Villanueva', '09171234577'),
(23, 'Olivia Ramos', 'olivia.ramos@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 6, '2024000012', 'Olivia', '', 'Ramos', '2007-12-06', 'Female', NULL, '', 'Paula Ramos', '09171234578'),
(24, 'Noah Gonzales', 'noah.gonzales@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 7, '2024000013', 'Noah', '', 'Gonzales', '2007-01-20', 'Male', NULL, '', 'Lucia Gonzales', '09171234579'),
(25, 'Amelia Ortega', 'amelia.ortega@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 7, '2024000014', 'Amelia', '', 'Ortega', '2007-02-25', 'Female', NULL, '', 'Hector Ortega', '09171234580'),
(26, 'Gabriel Navarro', 'gabriel.navarro@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 8, '2024000015', 'Gabriel', '', 'Navarro', '2007-03-15', 'Male', NULL, '', 'Marisa Navarro', '09171234581'),
(27, 'Luna De la Cruz', 'luna.delacruz@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 8, '2024000016', 'Luna', '', 'De la Cruz', '2007-04-18', 'Female', NULL, '', 'Pedro De la Cruz', '09171234582'),
(28, 'Owen Quintero', 'owen.quintero@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 9, '2024000017', 'Owen', '', 'Quintero', '2007-05-22', 'Male', NULL, '', 'Nora Quintero', '09171234583'),
(29, 'Zoe Castillo', 'zoe.castillo@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 9, '2024000018', 'Zoe', '', 'Castillo', '2007-06-28', 'Female', NULL, '', 'Mario Castillo', '09171234584'),
(30, 'Elias Pena', 'elias.pena@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 10, '2024000019', 'Elias', '', 'Pena', '2007-07-30', 'Male', NULL, '', 'Sara Pena', '09171234585'),
(31, 'Nora Alvarez', 'nora.alvarez@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 10, '2024000020', 'Nora', '', 'Alvarez', '2007-08-14', 'Female', NULL, '', 'Rafael Alvarez', '09171234586'),
(32, 'Mason Cruz', 'mason.cruz@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 11, '2024000021', 'Mason', '', 'Cruz', '2007-09-05', 'Male', NULL, '', 'Teresa Cruz', '09171234587'),
(33, 'Violet Serrano', 'violet.serrano@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 11, '2024000022', 'Violet', '', 'Serrano', '2007-10-09', 'Female', NULL, '', 'Hugo Serrano', '09171234588'),
(34, 'Levi Ortega', 'levi.ortega@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 12, '2024000023', 'Levi', '', 'Ortega', '2007-11-21', 'Male', NULL, '', 'Mila Ortega', '09171234589'),
(37, 'Hazel Navarro', 'hazel.navarro@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 13, '2024000026', 'Hazel', '', 'Navarro', '2008-02-16', 'Female', NULL, '', 'Rico Navarro', '09171234592'),
(38, 'Kai Mendoza', 'kai.mendoza@student.example.com', '$2b$10$FbOyhc87aEmfCsjFAdPbi./XUoDySj8eJVQ5HyBkD1DDWYMs1Eqru', 'learner', 'SHS', 14, '2024000027', 'Kai', '', 'Mendoza', '2008-03-23', 'Male', NULL, '', 'Lourdes Mendoza', '09171234593');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `actor_id` (`actor_id`),
  ADD KEY `created_at` (`created_at`),
  ADD KEY `entity_type` (`entity_type`),
  ADD KEY `action` (`action`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `materials`
--
ALTER TABLE `materials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `uploaded_by` (`uploaded_by`),
  ADD KEY `idx_materials_subject` (`subject_id`);

--
-- Indexes for table `outputs`
--
ALTER TABLE `outputs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_outputs_subject` (`subject_id`),
  ADD KEY `idx_outputs_student` (`student_id`),
  ADD KEY `material_id` (`material_id`);

--
-- Indexes for table `output_comments`
--
ALTER TABLE `output_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `commented_by` (`commented_by`),
  ADD KEY `idx_output_comments_output` (`output_id`);

--
-- Indexes for table `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_subjects_course` (`course_id`);

--
-- Indexes for table `subject_students`
--
ALTER TABLE `subject_students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_subject_student` (`subject_id`,`student_id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `subject_teachers`
--
ALTER TABLE `subject_teachers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subjectId` (`subjectId`),
  ADD KEY `teacherId` (`teacherId`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_users_course` (`course_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `materials`
--
ALTER TABLE `materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `outputs`
--
ALTER TABLE `outputs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `output_comments`
--
ALTER TABLE `output_comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `subject_students`
--
ALTER TABLE `subject_students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `subject_teachers`
--
ALTER TABLE `subject_teachers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `materials`
--
ALTER TABLE `materials`
  ADD CONSTRAINT `materials_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `materials_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `outputs`
--
ALTER TABLE `outputs`
  ADD CONSTRAINT `outputs_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `outputs_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `outputs_ibfk_3` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `output_comments`
--
ALTER TABLE `output_comments`
  ADD CONSTRAINT `output_comments_ibfk_1` FOREIGN KEY (`output_id`) REFERENCES `outputs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `output_comments_ibfk_2` FOREIGN KEY (`commented_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `subjects`
--
ALTER TABLE `subjects`
  ADD CONSTRAINT `fk_subjects_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `subject_students`
--
ALTER TABLE `subject_students`
  ADD CONSTRAINT `subject_students_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `subject_students_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `subject_teachers`
--
ALTER TABLE `subject_teachers`
  ADD CONSTRAINT `subject_teachers_ibfk_1` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `subject_teachers_ibfk_2` FOREIGN KEY (`teacherId`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
