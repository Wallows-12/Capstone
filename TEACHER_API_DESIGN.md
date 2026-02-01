# Teacher API Design Document

**Version:** 1.0  
**Date:** January 7, 2026  
**Status:** Complete (v1)

---

## Overview

The Teacher API provides comprehensive endpoints for educators to manage subjects, materials, quizzes, grades, and student interactions in the Virtuals E-Learning Management System (ELMS). All teacher endpoints are protected by role-based middleware and require authentication headers.

---

## Authentication & Authorization

### Required Headers
All requests to teacher endpoints must include:
```
x-user-role: teacher
x-user-id: <numeric user ID>
```

### Role Middleware
Teachers are authenticated via `middleware/requireRole.js` which validates the `x-user-role` header and returns:
- **401 Unauthorized** if the header is missing
- **403 Forbidden** if the role doesn't match "teacher"

---

## API Base Path
```
/api/teacher/
```

---

## Endpoints by Category

### 1. Subject Management

#### GET /subjects
Retrieve all subjects (optionally filtered by course).

**Query Parameters:**
- `course_id` (optional): Filter by course ID

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Mathematics",
    "description": "Algebra and Geometry",
    "course_id": 2,
    "course": "Grade 9",
    "level": "JHS"
  }
]
```

**Error Responses:**
- **500**: Database error

---

#### POST /subjects
Create a new subject.

**Request Body:**
```json
{
  "title": "Science",
  "description": "Physics and Chemistry",
  "course_id": 2
}
```

**Validation:**
- `title` (required, 1-255 characters)
- `course_id` (required, must exist in courses table)
- `description` (optional)

**Response (201 Created):**
```json
{
  "message": "Subject added",
  "id": 5
}
```

**Error Responses:**
- **400**: Missing required fields or invalid title length
- **400**: Course not found
- **500**: Database error

---

#### PUT /subjects/:id
Update an existing subject.

**Request Body:**
```json
{
  "title": "Advanced Mathematics",
  "description": "Calculus",
  "course_id": 2
}
```

**Response (200 OK):**
```json
{
  "message": "Subject updated"
}
```

**Error Responses:**
- **400**: Missing required fields or invalid title length
- **400**: Course not found
- **404**: Subject not found
- **500**: Database error

---

#### DELETE /subjects/:id
Delete a subject (cascades to related materials, outputs, quizzes).

**Response (200 OK):**
```json
{
  "message": "Subject deleted"
}
```

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

### 2. Student Enrollment Management

#### GET /subjects/:id/students
Retrieve all students enrolled in a subject.

**Response (200 OK):**
```json
[
  {
    "id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "lrn": "123456789101"
  }
]
```

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

#### POST /subjects/:id/students
Enroll a student in a subject.

**Request Body:**
```json
{
  "student_id": 10
}
```

**Response (201 Created):**
```json
{
  "message": "Student enrolled"
}
```

**Error Responses:**
- **400**: Missing student_id
- **400**: Student already enrolled
- **404**: Subject or student not found
- **500**: Database error

---

#### DELETE /subjects/:id/students/:studentId
Remove a student from a subject.

**Response (200 OK):**
```json
{
  "message": "Student removed"
}
```

**Error Responses:**
- **404**: Student enrollment not found
- **500**: Database error

---

### 3. Materials Management

#### GET /subjects/:id/materials
Retrieve all materials for a subject.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "subject_id": 5,
    "title": "Lesson 1: Introduction",
    "description": "Overview of the topic",
    "file_url": "/uploads/lesson1.pdf",
    "created_at": "2026-01-07T10:00:00Z"
  }
]
```

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

#### POST /subjects/:id/materials
Create a new material resource.

**Request Body:**
```json
{
  "title": "Lesson 2: Advanced Topics",
  "description": "Deep dive into concepts",
  "file_url": "/uploads/lesson2.pdf"
}
```

**Validation:**
- `title` (required)
- `file_url` (required)
- `description` (optional)

**Response (201 Created):**
```json
{
  "message": "Material added",
  "id": 2
}
```

**Error Responses:**
- **400**: Missing required fields
- **404**: Subject not found
- **500**: Database error

---

#### DELETE /subjects/:id/materials/:materialId
Delete a material (cascades to related outputs).

**Response (200 OK):**
```json
{
  "message": "Material deleted"
}
```

**Error Responses:**
- **404**: Material not found
- **500**: Database error

---

### 4. Output (Student Submission) Management

#### GET /subjects/:id/outputs
Retrieve all student outputs for a subject.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "material_id": 1,
    "student_id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "material_title": "Lesson 1: Introduction",
    "status": "submitted",
    "grade": 85,
    "submitted_at": "2026-01-07T14:30:00Z"
  }
]
```

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

#### GET /subjects/:id/outputs/:outputId
Retrieve a specific student output with comments.

**Response (200 OK):**
```json
{
  "output": {
    "id": 1,
    "material_id": 1,
    "student_id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "material_title": "Lesson 1",
    "status": "submitted",
    "grade": 85,
    "submission_text": "My answer is...",
    "submitted_at": "2026-01-07T14:30:00Z"
  },
  "comments": [
    {
      "id": 1,
      "teacher_id": 5,
      "teacher_name": "Ms. Smith",
      "comment_text": "Good work!",
      "created_at": "2026-01-07T15:00:00Z"
    }
  ]
}
```

**Error Responses:**
- **404**: Output not found
- **500**: Database error

---

#### PUT /subjects/:id/outputs/:outputId
Grade a student output.

**Request Body:**
```json
{
  "grade": 90,
  "status": "graded"
}
```

**Validation:**
- `grade` (optional, 0-100)
- `status` (optional: "submitted", "in-review", "graded")

**Response (200 OK):**
```json
{
  "message": "Output graded"
}
```

**Error Responses:**
- **400**: Invalid grade (not 0-100)
- **404**: Output not found
- **500**: Database error

---

#### POST /subjects/:id/outputs/:outputId/comments
Add feedback comment to a student output.

**Request Body:**
```json
{
  "comment_text": "Excellent work on problem 2!"
}
```

**Validation:**
- `comment_text` (required)

**Response (201 Created):**
```json
{
  "message": "Comment added",
  "id": 2
}
```

**Error Responses:**
- **400**: Missing comment_text
- **404**: Output not found
- **500**: Database error

---

### 5. Quiz Management

#### GET /subjects/:id/quizzes
Retrieve all quizzes for a subject.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "subject_id": 5,
    "title": "Quiz 1: Basics",
    "description": "Test your knowledge",
    "question_count": 5,
    "created_at": "2026-01-07T10:00:00Z"
  }
]
```

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

#### POST /subjects/:id/quizzes
Create a new quiz.

**Request Body:**
```json
{
  "title": "Quiz 2: Advanced",
  "description": "More challenging questions"
}
```

**Validation:**
- `title` (required)
- `description` (optional)

**Response (201 Created):**
```json
{
  "message": "Quiz added",
  "id": 2
}
```

**Error Responses:**
- **400**: Missing title
- **404**: Subject not found
- **500**: Database error

---

#### GET /subjects/:id/quizzes/:quizId
Retrieve quiz details with all questions and options.

**Response (200 OK):**
```json
{
  "quiz": {
    "id": 1,
    "subject_id": 5,
    "title": "Quiz 1: Basics",
    "description": "Test your knowledge"
  },
  "questions": [
    {
      "id": 1,
      "quiz_id": 1,
      "question_text": "What is 2+2?",
      "type": "multiple_choice",
      "options": [
        {
          "id": 1,
          "question_id": 1,
          "option_text": "4",
          "is_correct": true
        }
      ]
    }
  ]
}
```

**Error Responses:**
- **404**: Quiz not found
- **500**: Database error

---

#### DELETE /subjects/:id/quizzes/:quizId
Delete a quiz (cascades to questions, attempts, answers).

**Response (200 OK):**
```json
{
  "message": "Quiz deleted"
}
```

**Error Responses:**
- **404**: Quiz not found
- **500**: Database error

---

#### POST /subjects/:id/quizzes/:quizId/questions
Add a question to a quiz.

**Request Body:**
```json
{
  "question_text": "Which is the largest planet?",
  "type": "multiple_choice",
  "options": [
    {
      "option_text": "Jupiter",
      "is_correct": true
    },
    {
      "option_text": "Saturn",
      "is_correct": false
    }
  ]
}
```

**Validation:**
- `question_text` (required)
- `type` (required: "multiple_choice", "true_false", "short_answer")
- `options` (required for MC/TF, array of { option_text, is_correct })

**Response (201 Created):**
```json
{
  "message": "Question added",
  "questionId": 2
}
```

**Error Responses:**
- **400**: Missing required fields or invalid type
- **404**: Quiz not found
- **500**: Database error

---

#### DELETE /subjects/:id/quizzes/:quizId/questions/:qId
Delete a quiz question.

**Response (200 OK):**
```json
{
  "message": "Question deleted"
}
```

**Error Responses:**
- **404**: Question not found
- **500**: Database error

---

#### GET /subjects/:id/quizzes/:quizId/attempts
Retrieve all student attempts for a quiz.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "quiz_id": 1,
    "student_id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "score": 80,
    "status": "submitted",
    "submitted_at": "2026-01-07T14:00:00Z"
  }
]
```

**Error Responses:**
- **404**: Quiz not found
- **500**: Database error

---

#### GET /subjects/:id/quizzes/:quizId/attempts/:attemptId
Retrieve detailed quiz attempt with student answers.

**Response (200 OK):**
```json
{
  "attempt": {
    "id": 1,
    "quiz_id": 1,
    "student_id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "score": 80,
    "status": "submitted",
    "submitted_at": "2026-01-07T14:00:00Z"
  },
  "answers": [
    {
      "id": 1,
      "question_id": 1,
      "student_answer": "4",
      "is_correct": true,
      "points_earned": 20
    }
  ]
}
```

**Error Responses:**
- **404**: Attempt not found
- **500**: Database error

---

#### PUT /subjects/:id/quizzes/:quizId/attempts/:attemptId
Grade or update a quiz attempt.

**Request Body:**
```json
{
  "score": 90,
  "status": "graded"
}
```

**Response (200 OK):**
```json
{
  "message": "Attempt updated"
}
```

**Error Responses:**
- **404**: Attempt not found
- **500**: Database error

---

### 6. Grades & Analytics

#### GET /subjects/:id/grades
Retrieve class-wide grade summary for all students.

**Response (200 OK):**
```json
[
  {
    "id": 10,
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "lrn": "123456789101",
    "avg_output_grade": 87.5,
    "avg_quiz_score": 82.0,
    "overall_grade": 84.75
  }
]
```

**Calculation:** 
- `overall_grade` = (avg_output_grade × 0.5) + (avg_quiz_score × 0.5)

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

#### GET /subjects/:id/grades/:studentId
Retrieve detailed grade breakdown for a specific student.

**Response (200 OK):**
```json
{
  "summary": {
    "avg_output_grade": 87.5,
    "avg_quiz_score": 82.0,
    "overall_grade": 84.75
  },
  "outputs": [
    {
      "id": 1,
      "title": "Assignment 1",
      "status": "submitted",
      "grade": 85
    }
  ],
  "quizzes": [
    {
      "id": 1,
      "title": "Quiz 1",
      "status": "submitted",
      "score": 82
    }
  ]
}
```

**Error Responses:**
- **404**: Subject or student not found
- **500**: Database error

---

#### GET /subjects/:id/analytics
Retrieve class-wide performance analytics and grade distribution.

**Response (200 OK):**
```json
{
  "statistics": {
    "total_students": 25,
    "class_avg_output_grade": 85.2,
    "class_avg_quiz_score": 81.5,
    "max_output_grade": 98,
    "min_output_grade": 62,
    "max_quiz_score": 100,
    "min_quiz_score": 55,
    "total_outputs_graded": 47,
    "total_quizzes_attempted": 23
  },
  "distribution": {
    "grade_A": 8,
    "grade_B": 12,
    "grade_C": 4,
    "grade_F": 1
  }
}
```

**Grade Ranges:**
- A: 90+
- B: 80-89
- C: 70-79
- F: <70

**Error Responses:**
- **404**: Subject not found
- **500**: Database error

---

### 7. Profile & Notifications

#### GET /profile
Retrieve teacher profile information.

**Response (200 OK):**
```json
{
  "id": 5,
  "firstName": "Maria",
  "lastName": "Santos",
  "email": "maria@school.edu",
  "role": "teacher",
  "phone": "+639123456789",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

**Error Responses:**
- **404**: User not found
- **500**: Database error

---

#### PUT /profile
Update teacher profile information.

**Request Body:**
```json
{
  "firstName": "Maria",
  "lastName": "Santos",
  "email": "maria.santos@school.edu",
  "phone": "+639198765432"
}
```

**Validation:**
- `firstName` (required)
- `lastName` (required)
- `email` (required)
- `phone` (optional)

**Response (200 OK):**
```json
{
  "message": "Profile updated successfully"
}
```

**Error Responses:**
- **400**: Missing required fields
- **404**: User not found
- **500**: Database error

---

#### GET /notifications
Retrieve teacher notifications.

**Query Parameters:**
- `unread` (optional, "true" to show only unread)

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "user_id": 5,
    "type": "submission",
    "title": "New submission from Juan Dela Cruz",
    "description": "Juan Dela Cruz submitted \"Lesson 1: Introduction\"",
    "related_id": null,
    "is_read": false,
    "created_at": "2026-01-07T14:30:00Z"
  }
]
```

**Notification Types:**
- `submission`: New material submission
- `quiz_attempt`: Student completed a quiz
- `assignment`: Assignment-related notification
- `message`: Message notification

**Error Responses:**
- **500**: Database error

---

#### PUT /notifications/:id/read
Mark a single notification as read.

**Response (200 OK):**
```json
{
  "message": "Notification marked as read"
}
```

**Error Responses:**
- **404**: Notification not found
- **500**: Database error

---

#### PUT /notifications/read-all
Mark all unread notifications as read.

**Response (200 OK):**
```json
{
  "message": "42 notifications marked as read"
}
```

**Error Responses:**
- **500**: Database error

---

#### GET /notifications/count
Get count of unread notifications.

**Response (200 OK):**
```json
{
  "unread_count": 5
}
```

**Error Responses:**
- **500**: Database error

---

## Error Handling

### Standard Error Responses

**400 Bad Request**
```json
{
  "message": "Description of validation error"
}
```

**401 Unauthorized**
```json
{
  "message": "x-user-role header is required"
}
```

**403 Forbidden**
```json
{
  "message": "User role does not have permission"
}
```

**404 Not Found**
```json
{
  "message": "Resource not found"
}
```

**500 Internal Server Error**
```json
{
  "message": "Database error"
}
```

---

## Data Models

### Subject
```
{
  id: integer (PK)
  title: string (1-255 chars, required)
  description: text (optional)
  course_id: integer (FK to courses)
  created_at: timestamp
}
```

### Material
```
{
  id: integer (PK)
  subject_id: integer (FK)
  title: string
  description: text
  file_url: string
  created_at: timestamp
}
```

### Output
```
{
  id: integer (PK)
  material_id: integer (FK)
  student_id: integer (FK)
  submission_text: text
  status: enum ('submitted', 'in-review', 'graded')
  grade: decimal (0-100, nullable)
  submitted_at: timestamp
}
```

### Quiz
```
{
  id: integer (PK)
  subject_id: integer (FK)
  title: string
  description: text
  created_at: timestamp
}
```

### Quiz Question
```
{
  id: integer (PK)
  quiz_id: integer (FK)
  question_text: text
  type: enum ('multiple_choice', 'true_false', 'short_answer')
  created_at: timestamp
}
```

### Quiz Option
```
{
  id: integer (PK)
  question_id: integer (FK)
  option_text: text
  is_correct: boolean
}
```

### Quiz Attempt
```
{
  id: integer (PK)
  quiz_id: integer (FK)
  student_id: integer (FK)
  score: decimal (0-100, nullable)
  status: enum ('submitted', 'graded')
  submitted_at: timestamp
}
```

### Notification
```
{
  id: integer (PK)
  user_id: integer (FK)
  type: enum ('submission', 'quiz_attempt', 'assignment', 'message')
  title: string
  description: text
  related_id: integer (nullable, FK to related resource)
  is_read: boolean (default: false)
  created_at: timestamp
}
```

---

## Pagination & Limits

Currently, the API returns results as follows:
- **Notifications**: Limited to 50 most recent per request
- **Other endpoints**: No pagination applied (consider adding in v2)

---

## Rate Limiting

Not currently implemented. Consider adding in v2.

---

## Future Enhancements (v2.0)

- [ ] Pagination for all list endpoints
- [ ] Rate limiting per IP/user
- [ ] Bulk operations (e.g., bulk grade update)
- [ ] File upload endpoints with multipart/form-data
- [ ] WebSocket support for real-time notifications
- [ ] Export functionality (CSV, PDF)
- [ ] Attendance tracking endpoints
- [ ] Message/chat endpoints
- [ ] Plagiarism detection integration
- [ ] Advanced search and filtering

---

## Examples

### Complete Workflow: Create Quiz and Grade Attempt

1. **Create subject** (if needed)
   ```
   POST /api/teacher/subjects
   ```

2. **Create quiz**
   ```
   POST /api/teacher/subjects/5/quizzes
   ```

3. **Add questions to quiz**
   ```
   POST /api/teacher/subjects/5/quizzes/1/questions
   ```

4. **Student submits quiz attempt** (learner endpoint, not in this API)

5. **View all attempts**
   ```
   GET /api/teacher/subjects/5/quizzes/1/attempts
   ```

6. **View specific attempt with answers**
   ```
   GET /api/teacher/subjects/5/quizzes/1/attempts/1
   ```

7. **Grade the attempt**
   ```
   PUT /api/teacher/subjects/5/quizzes/1/attempts/1
   {
     "score": 95,
     "status": "graded"
   }
   ```

8. **View student grades**
   ```
   GET /api/teacher/subjects/5/grades/10
   ```

---

## Changelog

### v1.0 (2026-01-07)
- Initial API design complete
- 30+ endpoints implemented
- Full subject, materials, quiz, grades, profile, and notification management
- Role-based authorization in place

---

**Last Updated:** 2026-01-07  
**Status:** Complete and Ready for Testing
