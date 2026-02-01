# Database Migration Guide

## Migration: Add JHS/SHS Support

This migration adds support for both Junior High School (JHS) and Senior High School (SHS) learners.

### Changes:
1. Adds `level` column to users table (JHS or SHS)
2. Adds `course_id` column to users table (links to courses)
3. Adds JHS courses (Grade 7, 8, 9, 10)

### How to Run:

#### Option 1: Using MySQL Command Line
```bash
mysql -u root -p virtuals_db < backend/migrations/add_level_and_course_to_users.sql
```

#### Option 2: Using phpMyAdmin
1. Open phpMyAdmin in your browser
2. Select the `virtuals_db` database
3. Go to the "SQL" tab
4. Copy and paste the contents of `backend/migrations/add_level_and_course_to_users.sql`
5. Click "Go" to execute

#### Option 3: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your database
3. Open the SQL file: `backend/migrations/add_level_and_course_to_users.sql`
4. Execute the script

### After Migration:

The system will now support:
- **JHS Courses**: Grade 7, Grade 8, Grade 9, Grade 10
- **SHS Courses**: Academic - General, STEM, ABM, HUMSS, TVL

### Testing:
1. Restart your backend server
2. Try creating a JHS student from the admin panel
3. Select a JHS course (e.g., Grade 7)
4. Enroll them in subjects

### Rollback (if needed):
```sql
-- Remove foreign key constraint
ALTER TABLE users DROP FOREIGN KEY fk_users_course;

-- Remove columns
ALTER TABLE users DROP COLUMN course_id;
ALTER TABLE users DROP COLUMN level;

-- Remove JHS courses
DELETE FROM courses WHERE level = 'JHS';
```
