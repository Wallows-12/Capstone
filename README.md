# Virtuals ELMS - E-Learning Management System
## Capstone Project - January 2026
**Last Updated:** January 8, 2026 - Evening Session

Welcome to Virtuals ELMS, a comprehensive e-learning management system with professional dashboards and modern UI.

---

## 📋 Project Documentation

### Getting Started
- **[DATABASE_SETUP_GUIDE.md](DATABASE_SETUP_GUIDE.md)** - Database migration and setup instructions
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Seed data and integration testing guide

### API Documentation
- **[TEACHER_API_DESIGN.md](TEACHER_API_DESIGN.md)** - Complete API specification with 30+ endpoints

---

## Developer Update (Jan 27, 2026)

This repository received updates to support both Junior High (JHS) and Senior High (SHS) learners, improved seed/reset scripts, and a small frontend cleanup. Highlights:

- **Database**: added `users.level` (JHS/SHS) and `users.course_id` (FK -> `courses`). Migration and seed scripts are in `backend/migrations` (see `README.md` inside that folder for instructions). The safe seed uses `DELETE` then resets AUTO_INCREMENT to avoid FK constraint errors.
- **Backend**: `backend/routes/users.js` accepts and returns `level` and `course_id`. Subject endpoints also include `description` in responses. Server entry is [backend/server.js](backend/server.js#L1-L20).
- **Frontend**: Admin `AddUser` and `Users` pages support JHS/SHS flows and show course names. Removed learner pages: `Assignment.jsx`, `Attendance.jsx`, `Calendar.jsx`, `Classroom.jsx`; `App.jsx` and `components/LearnerSidebar.jsx` were updated accordingly.
- **Seeds**: `backend/migrations/reset_and_seed_test_data.sql` generates 1 admin, multiple teachers, and learners (2 per course) with realistic names for testing.

Quick run instructions (same as Quick Start below, include migrations/seed before starting the app if needed):

```bash
# apply migration(s)
mysql -u root -p virtuals_db < backend/migrations/add_level_and_course_to_users.sql

# or run the reset+seed script (this deletes data)
mysql -u root -p virtuals_db < backend/migrations/reset_and_seed_test_data.sql
```

Then start services:

```bash
cd backend
npm install
npm run dev

cd ../frontend
npm install
npm run dev
```

If you want, I can run a repo-wide search to remove any remaining references to the deleted learner pages or run integration tests against the seeded DB.

---

## 🚀 Quick Start

### 1. Setup Database
```bash
# Import the complete database backup
mysql -u root -p < virtuals_db-end-day-1-8-105pm.sql
```

### 2. Start Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Login
- **Teacher:** teacher@example.com / 123
- **Learner:** learner@example.com / 123
- **Admin:** admin@example.com / 123

---

## ✨ Features Implemented

### Task 1: Logout & Authentication ✅
- Role-based middleware
- Logout endpoint and UI
- Session management

### Task 2: Profile & Notifications ✅
- Teacher profile management
- Notification system with 4 types
- Real-time unread count display

### Task 3: API Design ✅
- Complete 30+ endpoint documentation
- Data models and error handling
- Example workflows

### Task 4: Teacher Subject Management ✅
- CRUD operations for subjects
- Student enrollment/removal
- Course-subject mapping (JHS/SHS)

### Task 5: Subject Management UI ✅
- Form-based subject creation
- Student enrollment dropdown
- Edit and delete operations

### Task 6: Materials & Outputs ✅
- Upload learning materials
- Student output/assignment grading
- Feedback comments system

### Task 7: Grades & Analytics ✅
- Class-wide grade summary
- Per-student detailed breakdown
- Grade distribution (A/B/C/F)
- Performance analytics

### Task 8: Quizzes ✅
- Quiz creation and management
- Multiple question types (MC/TF/SA)
- Quiz attempt grading
- Student answer tracking

### Task 9: Database Refinements ✅
- 50+ performance indexes
- Reporting views (3 views)
- Stored procedures (2 procedures)
- Auto-update triggers (2 triggers)

### Task 10: Integration Tests & Seed Data ✅
- 60+ integration tests
- Demo data for 8 users

### January 8, 2026 - UI Enhancements ✅
- **Professional Sidebar Design** - Unified dark gradient theme with blue accents
  - TeacherSidebar, AdminSidebar, LearnerSidebar all matching
  - Active state highlighting with left border
  - Smooth hover animations with translate effect
  - User profile display with name and account type
  - Gradient logout button with scale effect

- **Teacher Dashboard** - Comprehensive overview page
  - 4 stat cards: Total Subjects, Total Students, Pending Submissions, Total Activities
  - Subject cards grid with navigation
  - Quick action buttons for materials and grades
  - Real-time data from API
  - Clean design without oversized icons

- **Admin Dashboard** - System management overview
  - 4 stat cards: Total Users, Total Teachers, Total Students, Total Subjects
  - Recent users table with role badges
  - Quick actions for user management and subjects
  - Fixed API endpoints (uses /api/users)
  - Proper name display (firstName, middleName, lastName)
  - Student role filter includes "learner"

- **Bug Fixes**
  - Removed oversized icons from dashboard cards
  - Fixed database field mapping for user names
  - Fixed student count to include "learner" role
  - Corrected API endpoint usage
- 6 subjects with full curriculum
- 7+ assignments and 3+ quizzes

---

## 📁 Project Structure

```
Capstone-Virtuals/
├── backend/
│   ├── db.js                    # Shared database pool
│   ├── server.js                # Express server setup
│   ├── package.json             # Backend dependencies
│   ├── migrations/              # Database migrations
│   ├── routes/                  # API endpoints
│   ├── middleware/              # Auth & role checking
│   ├── helpers/                 # Utility functions
│   └── tests/                   # Integration tests
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main app routes
│   │   ├── pages/
│   │   │   ├── teacher/         # Teacher pages
│   │   │   ├── admin/           # Admin pages
│   │   │   └── learner/         # Learner pages
│   │   └── components/          # Reusable components
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
├── DATABASE_SETUP_GUIDE.md      # Migration instructions
├── TEACHER_API_DESIGN.md        # API documentation
├── TESTING_GUIDE.md             # Testing instructions
└── README.md                    # This file
```

---

## 🛠 Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL** - Database (10.4+)
- **bcryptjs** - Password hashing
- **Jest** - Testing framework

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Fetch API** - HTTP requests

---

## 📊 API Overview

### Endpoints by Category

| Category | Count | Status |
|---|---|---|
| Subject Management | 5 | ✅ Complete |
| Student Enrollment | 2 | ✅ Complete |
| Materials | 3 | ✅ Complete |
| Outputs/Submissions | 4 | ✅ Complete |
| Quizzes | 5 | ✅ Complete |
| Quiz Attempts | 3 | ✅ Complete |
| Grades & Analytics | 3 | ✅ Complete |
| Profile & Notifications | 7 | ✅ Complete |
| **Total** | **32** | **✅ Complete** |

All endpoints use role-based authorization and return consistent JSON responses.

---

## 🧪 Testing

### Run Integration Tests
```bash
cd backend
npm install --save-dev jest supertest
npm test
```

### Expected Test Results
- 60+ tests covering all endpoints
- Authorization & security tests
- CRUD operation validation
- Error handling verification

### Manual Testing
Login with demo credentials and:
1. Create subjects and enroll students
2. Upload materials and grade submissions
3. Create quizzes and review attempts
4. View class grades and analytics
5. Check notifications and profile

---

## 📈 Performance Features

### Database Optimization
- ✅ Comprehensive indexing (50+ indexes)
- ✅ Query optimization views
- ✅ Stored procedures for calculations
- ✅ Trigger-based automation

### Expected Performance
- Queries: 20-40% faster on large datasets
- Indexes: Optimized for teacher workflows
- Views: Pre-calculated statistics

---

## 🔐 Security

### Authentication
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control
- ✅ Header-based user identification
- ✅ Logout functionality

### Authorization
- ✅ `x-user-role` header validation
- ✅ `x-user-id` header verification
- ✅ Teacher-only endpoint protection
- ✅ Resource ownership checks

---

## 📝 Database Schema

### Core Tables
- `users` - Users (teachers, students, admin)
- `courses` - Course definitions (JHS, SHS tracks)
- `subjects` - Subjects under courses
- `subject_teachers` - Subject assignments
- `subject_students` - Student enrollments

### Teaching Tools
- `materials` - Learning resources
- `outputs` - Student submissions
- `output_comments` - Feedback
- `quizzes` - Quiz definitions
- `quiz_questions` - Questions
- `quiz_options` - MC/TF options
- `quiz_attempts` - Student attempts
- `student_answers` - Student responses

### System
- `notifications` - User notifications

---

## 🚧 Future Enhancements

### Not Yet Implemented
- [ ] Plagiarism detection
- [ ] Real-time group messaging
- [ ] File upload with multipart/form-data
- [ ] Attendance tracking
- [ ] Email notifications
- [ ] Mobile app
- [ ] Advanced analytics dashboards

### Version 2.0 Roadmap
- Pagination for all list endpoints
- Rate limiting
- WebSocket support for live updates
- CSV/PDF export functionality
- Plagiarism detection integration
- Multi-language support

---

## 📞 Support & Contact

For issues, questions, or contributions:
1. Check documentation files
2. Review test cases for examples
3. Check API design document
4. Verify seed data is loaded

---

## 📄 License

This project is part of an educational capstone project.

---

**Status:** Development Complete ✅  
**Last Updated:** January 7, 2026  
**Version:** 1.0