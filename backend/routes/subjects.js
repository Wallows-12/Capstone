const express = require("express");
const router = express.Router();
const db = require("../db");
const { logActivity } = require("../helpers/activityLogger");

// --- GET ALL SUBJECTS ---
router.get("/", (req, res) => {
  const { level, course_id } = req.query;

  let sql = `
    SELECT
      s.id,
      s.title,
      s.description,
      s.course_id,
      c.name AS course,
      c.level AS level
    FROM subjects s
    JOIN courses c ON s.course_id = c.id
  `;

  const params = [];

  if (level) {
    sql += " WHERE c.level = ?";
    params.push(level);
  }

  if (course_id) {
    sql += level ? " AND s.course_id = ?" : " WHERE s.course_id = ?";
    params.push(course_id);
  }

  sql += " ORDER BY s.id DESC";

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json(results);
  });
});

// --- ADD SUBJECT ---
router.post("/add", (req, res) => {
  const { title, description, course_id, level } = req.body;

  // Validate input
  if (!title || !course_id) {
    return res
      .status(400)
      .json({ message: "Title and course are required" });
  }

  const trimmedTitle = title.trim();
  const trimmedDescription = description ? description.trim() : "";

  if (trimmedTitle.length === 0 || trimmedTitle.length > 255) {
    return res
      .status(400)
      .json({ message: "Title must be between 1 and 255 characters" });
  }
  // verify course exists and optionally match level
  db.query("SELECT id, level FROM courses WHERE id = ?", [course_id], (err, courses) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (courses.length === 0) {
      return res.status(400).json({ message: "Course not found" });
    }
    // if level provided, ensure it matches the course's level
    if (level && courses[0].level !== level) {
      return res.status(400).json({ message: "Course level mismatch" });
    }

    db.query(
      "INSERT INTO subjects (title, description, course_id) VALUES (?, ?, ?)",
      [trimmedTitle, trimmedDescription, course_id],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        // Log subject creation
        const actorId = req.headers['x-user-id'] || 1;
        logActivity(actorId, "admin", "created", "subject", result.insertId, trimmedTitle, `Created subject in course ${course_id}`, null);
        res.status(201).json({ 
          message: "Subject added successfully",
          id: result.insertId 
        });
      }
    );
  });
});

// --- UPDATE SUBJECT ---
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { title, description, course_id, level } = req.body;

  // Validate input
  if (!title || !course_id) {
    return res
      .status(400)
      .json({ message: "Title and course are required" });
  }

  const trimmedTitle = title.trim();
  const trimmedDescription = description ? description.trim() : "";

  if (trimmedTitle.length === 0 || trimmedTitle.length > 255) {
    return res
      .status(400)
      .json({ message: "Title must be between 1 and 255 characters" });
  }

  // verify course exists and optionally match level before updating
  db.query("SELECT id, level FROM courses WHERE id = ?", [course_id], (err, courses) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (courses.length === 0) {
      return res.status(400).json({ message: "Course not found" });
    }
    if (level && courses[0].level !== level) {
      return res.status(400).json({ message: "Course level mismatch" });
    }

    db.query(
      "UPDATE subjects SET title=?, description=?, course_id=? WHERE id=?",
      [trimmedTitle, trimmedDescription, course_id, id],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: "Subject not found" });
        }
        const actorId = req.headers['x-user-id'] || 1;
        logActivity(actorId, "admin", "updated", "subject", id, trimmedTitle, "Updated subject details", null);
        res.json({ message: "Subject updated successfully" });
      }
    );
  });
});

// --- DELETE SUBJECT ---
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM subjects WHERE id=?", [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Subject not found" });
    }
    const actorId = req.headers['x-user-id'] || 1;
    logActivity(actorId, "admin", "deleted", "subject", id, `Subject ${id}`, "Deleted subject", null);
    res.json({ message: "Subject deleted successfully" });
  });
});

module.exports = router;

// -------------------------
// Subject <-> Students APIs
// -------------------------

// GET students in a subject
router.get('/:id/students', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT u.id, u.lrn, u.firstName, u.lastName, u.email
    FROM subject_students ss
    JOIN users u ON ss.student_id = u.id
    WHERE ss.subject_id = ?
  `;
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

// Enroll a student to a subject
router.post('/:id/students', (req, res) => {
  const { id } = req.params; // subject id
  const { student_id } = req.body;
  if (!student_id) return res.status(400).json({ message: 'student_id is required' });

  // ensure subject exists
  db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

    // ensure student exists
    db.query('SELECT id, firstName, lastName FROM users WHERE id = ?', [student_id], (err, users) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (users.length === 0) return res.status(404).json({ message: 'Student not found' });

      db.query(
        'INSERT INTO subject_students (subject_id, student_id) VALUES (?, ?)',
        [id, student_id],
        (err) => {
          if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Student already enrolled' });
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          const actorId = req.headers['x-user-id'] || 1;
          const studentName = `${users[0].firstName} ${users[0].lastName}`;
          logActivity(actorId, "admin", "enrolled", "enrollment", student_id, studentName, `Enrolled in subject ${id}`, student_id);
          res.status(201).json({ message: 'Student enrolled' });
        }
      );
    });
  });
});

// Remove a student from a subject
router.delete('/:id/students/:studentId', (req, res) => {
  const { id, studentId } = req.params;
  db.query('DELETE FROM subject_students WHERE subject_id = ? AND student_id = ?', [id, studentId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Enrollment not found' });
    const actorId = req.headers['x-user-id'] || 1;
    logActivity(actorId, "admin", "deleted", "enrollment", studentId, `Student ${studentId}`, `Removed from subject ${id}`, studentId);
    res.json({ message: 'Student removed from subject' });
  });
});
