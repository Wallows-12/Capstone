const express = require("express");
const router = express.Router();
const db = require("../db");
const requireRole = require("../middleware/requireRole");

// All admin routes require admin role
router.use(requireRole("admin"));

// ===== ACTIVITY LOGS =====

// GET activity logs with optional role filter
router.get('/activity', (req, res) => {
  const { role, limit, offset } = req.query;
  const pageLimit = parseInt(limit) || 100;
  const pageOffset = parseInt(offset) || 0;

  let sql = `
    SELECT 
      al.id,
      al.actor_id,
      al.actor_role,
      al.action,
      al.entity_type,
      al.entity_id,
      al.entity_name,
      al.description,
      al.related_user_id,
      al.created_at,
      u.firstName,
      u.lastName
    FROM activity_logs al
    LEFT JOIN users u ON al.actor_id = u.id
  `;
  
  const params = [];
  
  if (role) {
    sql += " WHERE al.actor_role = ?";
    params.push(role);
  }
  
  sql += " ORDER BY al.created_at DESC LIMIT ? OFFSET ?";
  params.push(pageLimit, pageOffset);
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    
    // Get total count
    let countSql = "SELECT COUNT(*) as total FROM activity_logs";
    if (role) {
      countSql += " WHERE actor_role = ?";
    }
    
    const countParams = role ? [role] : [];
    db.query(countSql, countParams, (err2, countResult) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ message: "Database error" });
      }
      
      res.json({
        data: results,
        total: countResult[0].total,
        limit: pageLimit,
        offset: pageOffset
      });
    });
  });
});

// ===== SUBJECT MANAGEMENT =====

// GET all subjects (optional ?level or ?course_id filter)
router.get('/subjects', (req, res) => {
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

// CREATE a new subject
router.post('/subjects', (req, res) => {
  const { title, description, course_id } = req.body;
  
  if (!title || !course_id) {
    return res.status(400).json({ message: "Title and course are required" });
  }
  
  const trimmedTitle = title.trim();
  const trimmedDescription = description ? description.trim() : "";
  
  if (trimmedTitle.length === 0 || trimmedTitle.length > 255) {
    return res.status(400).json({ message: "Title must be between 1 and 255 characters" });
  }
  
  // Verify course exists
  db.query("SELECT id FROM courses WHERE id = ?", [course_id], (err, courses) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (courses.length === 0) {
      return res.status(400).json({ message: "Course not found" });
    }
    
    db.query(
      "INSERT INTO subjects (title, description, course_id) VALUES (?, ?, ?)",
      [trimmedTitle, trimmedDescription, course_id],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        res.status(201).json({ 
          message: "Subject created successfully",
          id: result.insertId 
        });
      }
    );
  });
});

// UPDATE an existing subject
router.put('/subjects/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, course_id } = req.body;
  
  if (!title || !course_id) {
    return res.status(400).json({ message: "Title and course are required" });
  }
  
  const trimmedTitle = title.trim();
  const trimmedDescription = description ? description.trim() : "";
  
  if (trimmedTitle.length === 0 || trimmedTitle.length > 255) {
    return res.status(400).json({ message: "Title must be between 1 and 255 characters" });
  }
  
  // Verify course exists
  db.query("SELECT id FROM courses WHERE id = ?", [course_id], (err, courses) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (courses.length === 0) {
      return res.status(400).json({ message: "Course not found" });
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
        res.json({ message: "Subject updated successfully" });
      }
    );
  });
});

// DELETE a subject
router.delete('/subjects/:id', (req, res) => {
  const { id } = req.params;
  
  db.query("DELETE FROM subjects WHERE id=?", [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Subject not found" });
    }
    res.json({ message: "Subject deleted successfully" });
  });
});

// ===== TEACHER-SUBJECT ASSIGNMENT =====

// List teachers assigned to a subject
router.get('/subjects/:id/teachers', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT u.id, u.firstName, u.lastName, u.email
    FROM subject_teachers st
    JOIN users u ON st.teacherId = u.id
    WHERE st.subjectId = ? AND u.role = 'teacher'
    ORDER BY u.lastName, u.firstName
  `;
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
});

// Assign a teacher to a subject
router.post('/subjects/:id/teachers', (req, res) => {
  const { id } = req.params; // subject id
  const { teacher_id } = req.body;
  if (!teacher_id) return res.status(400).json({ message: 'teacher_id is required' });

  // Ensure subject exists
  db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

    // Ensure teacher exists and is a teacher
    db.query("SELECT id FROM users WHERE id = ? AND role = 'teacher'", [teacher_id], (err, users) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (users.length === 0) return res.status(404).json({ message: 'Teacher not found' });

      // Create mapping, prevent duplicates
      db.query(
        'INSERT INTO subject_teachers (subjectId, teacherId) VALUES (?, ?)',
        [id, teacher_id],
        (err, result) => {
          if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Teacher already assigned to this subject' });
            return res.status(500).json({ message: 'Database error' });
          }
          res.status(201).json({ message: 'Teacher assigned', id: result.insertId });
        }
      );
    });
  });
});

// Unassign a teacher from a subject
router.delete('/subjects/:id/teachers/:teacherId', (req, res) => {
  const { id, teacherId } = req.params;
  db.query('DELETE FROM subject_teachers WHERE subjectId = ? AND teacherId = ?', [id, teacherId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Assignment not found' });
    res.json({ message: 'Teacher unassigned from subject' });
  });
});

// List subjects for a given teacher
router.get('/teachers/:teacherId/subjects', (req, res) => {
  const { teacherId } = req.params;
  const sql = `
    SELECT s.id, s.title, s.course_id
    FROM subject_teachers st
    JOIN subjects s ON st.subjectId = s.id
    WHERE st.teacherId = ?
    ORDER BY s.id DESC
  `;
  db.query(sql, [teacherId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
});

module.exports = router;
