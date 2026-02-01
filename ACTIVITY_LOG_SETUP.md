# Activity Log Setup

## Overview
The Activity Log system now tracks all system changes (add, update, delete, enroll) across the platform.

## What's Included

### Database (Backend)
- New migration: `backend/migrations/create_activity_logs_table.sql` - creates the `activity_logs` table.
- New helper: `backend/helpers/activityLogger.js` - provides `logActivity()` function to insert activity records.

### Backend Routes Updated
All CRUD operations now log to the activity table:
- **Users**: add, update, delete user accounts
- **Subjects**: add, update, delete subjects
- **Enrollments**: enroll/remove students from subjects
- **(Later)** Teacher materials/activities, student outputs, quiz submissions

### Admin API
- **GET `/api/admin/activity`** - retrieves activity logs with optional `?role=` filter and pagination.
- Supports: `?role=admin|teacher|learner`, `?limit=100`, `?offset=0`

### Frontend
- **ActivityLog.jsx** - now fetches from `/api/admin/activity` endpoint instead of synthesizing from users/subjects.
- Displays actor name, action, entity type, and timestamp.
- Tabs to filter by admin/teacher/learner roles.

## Setup Steps

### 1. Apply Database Migration
```bash
mysql -u root -p virtuals_db < backend/migrations/create_activity_logs_table.sql
```

### 2. Restart Backend
```bash
cd backend
npm run dev
```

### 3. Test Activity Log
1. Open admin panel
2. Add/update/delete a user or subject
3. Navigate to admin sidebar → Activity Log
4. You should see the actions appear in real-time

## Architecture

### Activity Log Entry
```json
{
  "id": 1,
  "actor_id": 1,
  "actor_role": "admin",
  "action": "created|updated|deleted|enrolled",
  "entity_type": "user|subject|material|output|enrollment",
  "entity_id": 5,
  "entity_name": "John Doe",
  "description": "Created admin account",
  "related_user_id": null,
  "created_at": "2026-01-27T10:30:00Z"
}
```

## Future Enhancements
- Add logging for teacher materials uploads
- Add logging for student output submissions
- Add logging for quiz attempts and grading
- Export activity logs to CSV/PDF
- Advanced filtering and search
- Real-time activity stream

## Notes
- Activity logs are **immutable** — once created, they cannot be edited or deleted (by design).
- Admin role is required to view the Activity Log.
- Pagination supports large datasets efficiently.
