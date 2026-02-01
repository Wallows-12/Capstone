const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");
const requireRole = require("../middleware/requireRole");
const { logActivity } = require("../helpers/activityLogger");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|txt|jpg|jpeg|png|gif|zip|rar/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, JPG, PNG, GIF, ZIP, RAR'));
    }
  }
});

// All teacher routes require teacher role
router.use(requireRole("teacher"));

// Helper function to verify teacher is assigned to a subject
const verifyTeacherAssignment = (subjectId, teacherId, callback) => {
  console.log('🔍 Verifying teacher assignment:', { subjectId, teacherId });
  db.query(
    'SELECT id FROM subject_teachers WHERE subjectId = ? AND teacherId = ?',
    [subjectId, teacherId],
    (err, results) => {
      if (err) {
        console.error('❌ Database error in verifyTeacherAssignment:', err);
        return callback({ status: 500, message: 'Database error' });
      }
      console.log('✅ Query results:', results);
      if (results.length === 0) return callback({ status: 403, message: 'Not assigned to this subject' });
      callback(null);
    }
  );
};

// GET subjects assigned to this teacher (optional ?course_id)
router.get("/subjects", (req, res) => {
  const { course_id } = req.query;
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({ message: "User ID is required" });
  }

  let sql = `
    SELECT s.id, s.title, s.description, s.course_id, c.name AS course, c.level AS level
    FROM subjects s
    JOIN courses c ON s.course_id = c.id
    JOIN subject_teachers st ON st.subjectId = s.id
    WHERE st.teacherId = ?
  `;
  const params = [userId];
  if (course_id) {
    sql += " AND s.course_id = ?";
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

// Students in subject
router.get('/subjects/:id/students', (req, res) => {
  const { id } = req.params;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) {
    return res.status(401).json({ message: 'User ID is required' });
  }

  // Verify teacher is assigned to this subject
  db.query('SELECT id FROM subject_teachers WHERE subjectId = ? AND teacherId = ?', [id, teacherId], (err, st) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (st.length === 0) return res.status(403).json({ message: 'Not assigned to this subject' });

    const sql = `
      SELECT u.id, u.lrn, u.firstName, u.lastName, u.email
      FROM subject_students ss
      JOIN users u ON ss.student_id = u.id
      WHERE ss.subject_id = ?
      ORDER BY u.lastName, u.firstName
    `;
    db.query(sql, [id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      res.json(results);
    });
  });
});

// Enroll a student
router.post('/subjects/:id/students', (req, res) => {
  const { id } = req.params;
  const { student_id } = req.body;
  const teacherId = req.headers['x-user-id'];
  if (!student_id) return res.status(400).json({ message: 'student_id is required' });
  if (!teacherId) return res.status(401).json({ message: 'User ID is required' });

  // Ensure teacher is assigned to this subject
  db.query('SELECT id FROM subject_teachers WHERE subjectId = ? AND teacherId = ?', [id, teacherId], (err, st) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (st.length === 0) return res.status(403).json({ message: 'Not assigned to this subject' });

  db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

    db.query('SELECT id FROM users WHERE id = ?', [student_id], (err, users) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (users.length === 0) return res.status(404).json({ message: 'Student not found' });

      db.query('INSERT INTO subject_students (subject_id, student_id) VALUES (?, ?)', [id, student_id], (err) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Student already enrolled' });
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        res.status(201).json({ message: 'Student enrolled' });
      });
    });
  });
  });
});

// Remove student
router.delete('/subjects/:id/students/:studentId', (req, res) => {
  const { id, studentId } = req.params;
  const teacherId = req.headers['x-user-id'];
  if (!teacherId) return res.status(401).json({ message: 'User ID is required' });

  // Ensure teacher is assigned to this subject
  db.query('SELECT id FROM subject_teachers WHERE subjectId = ? AND teacherId = ?', [id, teacherId], (err, st) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (st.length === 0) return res.status(403).json({ message: 'Not assigned to this subject' });

  db.query('DELETE FROM subject_students WHERE subject_id = ? AND student_id = ?', [id, studentId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Enrollment not found' });
    res.json({ message: 'Student removed from subject' });
  });
  });
});

// ===== MATERIALS =====

// GET materials for a subject
router.get('/subjects/:id/materials', (req, res) => {
  const { id } = req.params;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) {
    return res.status(401).json({ message: 'User ID is required' });
  }

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    const sql = `
      SELECT m.id, m.title, m.type, m.description, m.file_url, u.firstName, u.lastName, m.created_at
      FROM materials m
      LEFT JOIN users u ON m.uploaded_by = u.id
      WHERE m.subject_id = ?
      ORDER BY m.created_at DESC
    `;
    db.query(sql, [id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      res.json(results);
    });
  });
});

// UPDATE material
router.put('/subjects/:id/materials/:materialId', (req, res) => {
  const { id, materialId } = req.params;
  const { title, description, file_url } = req.body;
  const teacherId = req.headers['x-user-id'];
  
  if (!title) return res.status(400).json({ message: 'Title is required' });
  if (!teacherId) return res.status(401).json({ message: 'User ID is required' });

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    db.query('SELECT id FROM materials WHERE id = ? AND subject_id = ?', [materialId, id], (err, materials) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (materials.length === 0) return res.status(404).json({ message: 'Material not found' });

      db.query(
        'UPDATE materials SET title = ?, description = ?, file_url = ? WHERE id = ? AND subject_id = ?',
        [title.trim(), description ? description.trim() : '', file_url || '', materialId, id],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          if (result.affectedRows === 0) return res.status(404).json({ message: 'Material not found' });
          // Log activity
          db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
            const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
            logActivity(teacherId, 'teacher', 'modified', 'material', materialId, title.trim(), `Updated material "${title.trim()}" in ${subjectName}`, null);
          });
          res.json({ message: 'Material updated' });
        }
      );
    });
  });
});

// ADD material with file upload
router.post('/subjects/:id/materials', upload.single('file'), (req, res) => {
  const { id } = req.params;
  const { title, type, description, file_url } = req.body;
  const teacherId = req.headers['x-user-id'];
  
  if (!title) return res.status(400).json({ message: 'Title is required' });
  if (!teacherId) return res.status(401).json({ message: 'User ID is required' });

  // Get file URL - prioritize uploaded file over manual URL
  const finalFileUrl = req.file ? `/uploads/${req.file.filename}` : (file_url || '');
  const materialType = type || 'material'; // default to 'material' if not specified

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

      db.query(
        'INSERT INTO materials (subject_id, title, type, description, file_url, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)',
        [id, title.trim(), materialType, description ? description.trim() : '', finalFileUrl, teacherId],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          // Log activity
          db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
            const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
            logActivity(teacherId, 'teacher', 'created', 'material', result.insertId, title.trim(), `Uploaded material "${title.trim()}" to ${subjectName}`, null);
          });
          res.status(201).json({ 
            message: materialType === 'activity' ? 'Activity added' : 'Material added', 
            id: result.insertId,
            file_url: finalFileUrl 
          });
        }
      );
    });
  });
});

// DELETE material
router.delete('/subjects/:id/materials/:materialId', (req, res) => {
  const { id, materialId } = req.params;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) return res.status(401).json({ message: 'User ID is required' });

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    // Fetch material title before deleting
    db.query('SELECT title FROM materials WHERE id = ? AND subject_id = ?', [materialId, id], (e1, mats) => {
      if (e1) return res.status(500).json({ message: 'Database error' });
      if (mats.length === 0) return res.status(404).json({ message: 'Material not found' });
      const materialTitle = mats[0].title;

      db.query('DELETE FROM materials WHERE id = ? AND subject_id = ?', [materialId, id], (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Material not found' });
        // Log activity
        db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
          const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
          logActivity(teacherId, 'teacher', 'deleted', 'material', materialId, materialTitle, `Deleted material "${materialTitle}" from ${subjectName}`, null);
        });
        res.json({ message: 'Material deleted' });
      });
    });
  });
});

// ===== OUTPUTS (Submissions) =====

// GET outputs for a subject
router.get('/subjects/:id/outputs', (req, res) => {
  const { id } = req.params;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) {
    return res.status(401).json({ message: 'User ID is required' });
  }

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    const sql = `
      SELECT o.id, o.title, o.student_id, u.firstName, u.lastName, u.lrn, 
             o.status, o.grade, o.submitted_at, o.created_at
      FROM outputs o
      JOIN users u ON o.student_id = u.id
      WHERE o.subject_id = ?
      ORDER BY o.created_at DESC
    `;
    db.query(sql, [id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      res.json(results);
    });
  });
});

// GET single output with comments
router.get('/subjects/:id/outputs/:outputId', (req, res) => {
  const { id, outputId } = req.params;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) {
    return res.status(401).json({ message: 'User ID is required' });
  }

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    const sql = `
      SELECT o.id, o.title, o.content, o.file_url, o.student_id, u.firstName, u.lastName, u.lrn,
             o.status, o.grade, o.submitted_at, o.graded_at, o.created_at
      FROM outputs o
      JOIN users u ON o.student_id = u.id
      WHERE o.subject_id = ? AND o.id = ?
    `;
    db.query(sql, [id, outputId], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (results.length === 0) return res.status(404).json({ message: 'Output not found' });

      const output = results[0];
      // Fetch comments
      db.query(
        `SELECT oc.id, oc.comment_text, u.firstName, u.lastName, oc.created_at
         FROM output_comments oc
         JOIN users u ON oc.commented_by = u.id
         WHERE oc.output_id = ?
         ORDER BY oc.created_at ASC`,
        [outputId],
        (err, comments) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          res.json({ ...output, comments });
        }
      );
    });
  });
});

// UPDATE output status and grade
router.put('/subjects/:id/outputs/:outputId', (req, res) => {
  const { id, outputId } = req.params;
  const { status, grade } = req.body;
  const teacherId = req.headers['x-user-id'];
  
  if (!teacherId) {
    return res.status(401).json({ message: 'User ID is required' });
  }
  
  // Validate grade range if provided
  if (grade !== undefined && grade !== null && (grade < 0 || grade > 100)) {
    return res.status(400).json({ message: 'Grade must be between 0 and 100' });
  }

  verifyTeacherAssignment(id, teacherId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    db.query('SELECT id FROM outputs WHERE id = ? AND subject_id = ?', [outputId, id], (err, outputs) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (outputs.length === 0) return res.status(404).json({ message: 'Output not found' });

      let sql = 'UPDATE outputs SET';
      const values = [];
      if (status) {
        sql += ' status = ?';
        values.push(status);
      }
      if (grade !== undefined && grade !== null) {
        sql += values.length > 0 ? ', grade = ?' : ' grade = ?';
        values.push(grade);
      }
      if (status && grade !== undefined && grade !== null) {
        sql += ', graded_at = NOW()';
      } else if (grade !== undefined && grade !== null) {
        sql += ', graded_at = NOW()';
      }
      sql += ' WHERE id = ? AND subject_id = ?';
      values.push(outputId, id);

      db.query(sql, values, (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Output not found' });
        // Log grading activity if grade was set
        if (grade !== undefined && grade !== null) {
          db.query('SELECT o.title, o.student_id, u.firstName, u.lastName FROM outputs o JOIN users u ON o.student_id = u.id WHERE o.id = ?', [outputId], (e2, outs) => {
            if (outs && outs.length > 0) {
              const out = outs[0];
              const studentName = `${out.firstName} ${out.lastName}`;
              logActivity(teacherId, 'teacher', 'modified', 'output', outputId, out.title, `Graded "${out.title}" (${grade}/100) for ${studentName}`, out.student_id);
            }
          });
        }
        res.json({ message: 'Output updated' });
      });
    });
  });
});

// ADD comment on output
router.post('/subjects/:id/outputs/:outputId/comments', (req, res) => {
  const { id, outputId } = req.params;
  const { comment_text } = req.body;
  const userId = req.headers['x-user-id'];
  
  if (!comment_text) return res.status(400).json({ message: 'Comment text is required' });
  if (!userId) return res.status(401).json({ message: 'User ID is required' });

  verifyTeacherAssignment(id, userId, (err) => {
    if (err) return res.status(err.status).json({ message: err.message });

    db.query('SELECT id FROM outputs WHERE id = ? AND subject_id = ?', [outputId, id], (err, outputs) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (outputs.length === 0) return res.status(404).json({ message: 'Output not found' });

      db.query(
        'INSERT INTO output_comments (output_id, commented_by, comment_text) VALUES (?, ?, ?)',
        [outputId, userId, comment_text],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          res.status(201).json({ message: 'Comment added', id: result.insertId });
        }
      );
    });
  });
});

// ===== QUIZZES =====

// GET quizzes for a subject
router.get('/subjects/:id/quizzes', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT q.id, q.title, q.description, q.total_points, q.created_at
    FROM quizzes q
    WHERE q.subject_id = ?
    ORDER BY q.created_at DESC
  `;
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

// ADD quiz
router.post('/subjects/:id/quizzes', (req, res) => {
  const { id } = req.params;
  const { title, description, total_points } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });
  
  // Validate total_points if provided
  if (total_points !== undefined && total_points !== null && Number(total_points) <= 0) {
    return res.status(400).json({ message: 'Total points must be greater than 0' });
  }

  db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

    const teacherId = req.headers['x-user-id'];
    db.query(
      'INSERT INTO quizzes (subject_id, title, description, total_points) VALUES (?, ?, ?, ?)',
      [id, title.trim(), description ? description.trim() : '', total_points || 100],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        // Log activity
        if (teacherId) {
          db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
            const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
            logActivity(teacherId, 'teacher', 'created', 'quiz', result.insertId, title.trim(), `Created quiz "${title.trim()}" in ${subjectName}`, null);
          });
        }
        res.status(201).json({ message: 'Quiz created', id: result.insertId });
      }
    );
  });
});

// GET single quiz with questions
router.get('/subjects/:id/quizzes/:quizId', (req, res) => {
  const { id, quizId } = req.params;
  db.query('SELECT * FROM quizzes WHERE id = ? AND subject_id = ?', [quizId, id], (err, quizzes) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (quizzes.length === 0) return res.status(404).json({ message: 'Quiz not found' });

    const quiz = quizzes[0];
    db.query(
      'SELECT id, question_text, question_type, points FROM quiz_questions WHERE quiz_id = ? ORDER BY id',
      [quizId],
      (err, questions) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        
        // Fetch options for each question
        Promise.all(
          questions.map(q => 
            new Promise((resolve) => {
              db.query('SELECT id, option_text, is_correct FROM quiz_options WHERE question_id = ?', [q.id], (err, opts) => {
                resolve({ ...q, options: opts || [] });
              });
            })
          )
        ).then(questionsWithOptions => {
          res.json({ ...quiz, questions: questionsWithOptions });
        });
      }
    );
  });
});

// DELETE quiz
router.delete('/subjects/:id/quizzes/:quizId', (req, res) => {
  const { id, quizId } = req.params;
  const teacherId = req.headers['x-user-id'];
  // Fetch quiz title before deleting
  db.query('SELECT title FROM quizzes WHERE id = ? AND subject_id = ?', [quizId, id], (e1, quizzes) => {
    if (e1) return res.status(500).json({ message: 'Database error' });
    if (quizzes.length === 0) return res.status(404).json({ message: 'Quiz not found' });
    const quizTitle = quizzes[0].title;

    db.query('DELETE FROM quizzes WHERE id = ? AND subject_id = ?', [quizId, id], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Quiz not found' });
      // Log activity
      if (teacherId) {
        db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
          const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
          logActivity(teacherId, 'teacher', 'deleted', 'quiz', quizId, quizTitle, `Deleted quiz "${quizTitle}" from ${subjectName}`, null);
        });
      }
      res.json({ message: 'Quiz deleted' });
    });
  });
});

// ADD question to quiz
router.post('/subjects/:id/quizzes/:quizId/questions', (req, res) => {
  const { id, quizId } = req.params;
  const { question_text, question_type, points, options } = req.body;
  if (!question_text) return res.status(400).json({ message: 'Question text is required' });

  db.query('SELECT id FROM quizzes WHERE id = ? AND subject_id = ?', [quizId, id], (err, quizzes) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (quizzes.length === 0) return res.status(404).json({ message: 'Quiz not found' });

    db.query(
      'INSERT INTO quiz_questions (quiz_id, question_text, question_type, points) VALUES (?, ?, ?, ?)',
      [quizId, question_text, question_type || 'multiple_choice', points || 1],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        const questionId = result.insertId;

        // Insert options if provided
        if (options && options.length > 0) {
          const optionValues = options.map(o => [questionId, o.option_text, o.is_correct || false]);
          db.query(
            'INSERT INTO quiz_options (question_id, option_text, is_correct) VALUES ?',
            [optionValues],
            (err) => {
              if (err) console.error(err);
              res.status(201).json({ message: 'Question added', id: questionId });
            }
          );
        } else {
          res.status(201).json({ message: 'Question added', id: questionId });
        }
      }
    );
  });
});

// DELETE question
router.delete('/subjects/:id/quizzes/:quizId/questions/:qId', (req, res) => {
  const { id, quizId, qId } = req.params;
  db.query(
    'DELETE qq FROM quiz_questions qq JOIN quizzes q ON qq.quiz_id = q.id WHERE q.id = ? AND q.subject_id = ? AND qq.id = ?',
    [quizId, id, qId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Question not found' });
      res.json({ message: 'Question deleted' });
    }
  );
});

// GET quiz attempts (for teacher to review)
router.get('/subjects/:id/quizzes/:quizId/attempts', (req, res) => {
  const { id, quizId } = req.params;
  const sql = `
    SELECT qa.id, qa.student_id, u.firstName, u.lastName, u.lrn, qa.score, qa.status, qa.submitted_at, qa.graded_at
    FROM quiz_attempts qa
    JOIN users u ON qa.student_id = u.id
    JOIN quizzes q ON qa.quiz_id = q.id
    WHERE q.id = ? AND q.subject_id = ?
    ORDER BY qa.created_at DESC
  `;
  db.query(sql, [quizId, id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

// GET single attempt with answers
router.get('/subjects/:id/quizzes/:quizId/attempts/:attemptId', (req, res) => {
  const { id, quizId, attemptId } = req.params;
  db.query(
    `SELECT qa.id, qa.student_id, u.firstName, u.lastName, qa.score, qa.status, qa.submitted_at
     FROM quiz_attempts qa
     JOIN users u ON qa.student_id = u.id
     JOIN quizzes q ON qa.quiz_id = q.id
     WHERE qa.id = ? AND q.id = ? AND q.subject_id = ?`,
    [attemptId, quizId, id],
    (err, attempts) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (attempts.length === 0) return res.status(404).json({ message: 'Attempt not found' });

      const attempt = attempts[0];
      db.query(
        `SELECT sa.id, sa.question_id, qq.question_text, sa.answer_text, sa.selected_option_id, 
                oo.option_text, sa.is_correct, sa.points_earned
         FROM student_answers sa
         JOIN quiz_questions qq ON sa.question_id = qq.id
         LEFT JOIN quiz_options oo ON sa.selected_option_id = oo.id
         WHERE sa.attempt_id = ?`,
        [attemptId],
        (err, answers) => {
          if (err) return res.status(500).json({ message: 'Database error' });
          res.json({ ...attempt, answers });
        }
      );
    }
  );
});

// UPDATE attempt score (for manual grading)
router.put('/subjects/:id/quizzes/:quizId/attempts/:attemptId', (req, res) => {
  const { id, quizId, attemptId } = req.params;
  const { score, status } = req.body;

  db.query(
    `UPDATE quiz_attempts SET score = ?, status = ?, graded_at = NOW()
     WHERE id = ? AND quiz_id = ? AND quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)`,
    [score, status || 'graded', attemptId, quizId, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Attempt not found' });
      res.json({ message: 'Attempt updated' });
    }
  );
});

// ===== GRADES & ANALYTICS =====

// GET grades summary for a subject (all students)
router.get('/subjects/:id/grades', (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT 
      u.id,
      u.firstName,
      u.lastName,
      u.lrn,
      AVG(o.grade) AS avg_output_grade,
      COUNT(DISTINCT o.id) AS output_count,
      AVG(qa.score) AS avg_quiz_score,
      COUNT(DISTINCT qa.id) AS quiz_count,
      ROUND((COALESCE(AVG(o.grade), 0) * 0.5 + COALESCE(AVG(qa.score), 0) * 0.5), 2) AS overall_grade
    FROM subject_students ss
    JOIN users u ON ss.student_id = u.id
    LEFT JOIN outputs o ON o.student_id = u.id AND o.subject_id = ?
    LEFT JOIN quiz_attempts qa ON qa.student_id = u.id AND qa.quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)
    WHERE ss.subject_id = ?
    GROUP BY u.id, u.firstName, u.lastName, u.lrn
    ORDER BY overall_grade DESC
  `;
  db.query(sql, [id, id, id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

// GET detailed grades for a specific student in a subject
router.get('/subjects/:id/grades/:studentId', (req, res) => {
  const { id, studentId } = req.params;
  
  // Get output grades
  db.query(
    `SELECT o.id, o.title, o.grade, o.status, o.submitted_at
     FROM outputs o
     WHERE o.subject_id = ? AND o.student_id = ?
     ORDER BY o.created_at DESC`,
    [id, studentId],
    (err, outputs) => {
      if (err) return res.status(500).json({ message: 'Database error' });

      // Get quiz scores
      db.query(
        `SELECT qa.id, q.title, qa.score, qa.status, qa.submitted_at
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id
         WHERE q.subject_id = ? AND qa.student_id = ?
         ORDER BY qa.created_at DESC`,
        [id, studentId],
        (err, quizzes) => {
          if (err) return res.status(500).json({ message: 'Database error' });

          // Calculate summary
          const outputGrades = outputs.filter(o => o.grade !== null).map(o => o.grade);
          const quizScores = quizzes.filter(q => q.score !== null).map(q => q.score);
          
          const avgOutput = outputGrades.length > 0 
            ? (outputGrades.reduce((a, b) => a + b, 0) / outputGrades.length).toFixed(2)
            : null;
          const avgQuiz = quizScores.length > 0 
            ? (quizScores.reduce((a, b) => a + b, 0) / quizScores.length).toFixed(2)
            : null;
          const overall = (avgOutput && avgQuiz)
            ? ((parseFloat(avgOutput) * 0.5 + parseFloat(avgQuiz) * 0.5)).toFixed(2)
            : avgOutput || avgQuiz || null;

          res.json({
            outputs,
            quizzes,
            summary: {
              avg_output_grade: avgOutput,
              avg_quiz_score: avgQuiz,
              overall_grade: overall,
            }
          });
        }
      );
    }
  );
});

// GET performance analytics for a subject (class-wide stats)
router.get('/subjects/:id/analytics', (req, res) => {
  const { id } = req.params;

  // Get class-wide statistics
  db.query(
    `SELECT 
      COUNT(DISTINCT ss.student_id) AS total_students,
      ROUND(AVG(o.grade), 2) AS class_avg_output_grade,
      ROUND(MIN(o.grade), 2) AS min_output_grade,
      ROUND(MAX(o.grade), 2) AS max_output_grade,
      ROUND(AVG(qa.score), 2) AS class_avg_quiz_score,
      ROUND(MIN(qa.score), 2) AS min_quiz_score,
      ROUND(MAX(qa.score), 2) AS max_quiz_score,
      COUNT(DISTINCT o.id) AS total_outputs_graded,
      COUNT(DISTINCT qa.id) AS total_quizzes_attempted
    FROM subject_students ss
    LEFT JOIN outputs o ON o.student_id = ss.student_id AND o.subject_id = ? AND o.grade IS NOT NULL
    LEFT JOIN quiz_attempts qa ON qa.student_id = ss.student_id AND qa.quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?) AND qa.score IS NOT NULL
    WHERE ss.subject_id = ?`,
    [id, id, id],
    (err, stats) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }

      // Get grade distribution
      db.query(
        `SELECT 
          SUM(CASE WHEN (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) >= 90 THEN 1 ELSE 0 END) AS grade_A,
          SUM(CASE WHEN (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) >= 80 AND (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) < 90 THEN 1 ELSE 0 END) AS grade_B,
          SUM(CASE WHEN (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) >= 70 AND (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) < 80 THEN 1 ELSE 0 END) AS grade_C,
          SUM(CASE WHEN (o.grade * 0.5 + COALESCE(qa.score, 50) * 0.5) < 70 THEN 1 ELSE 0 END) AS grade_F
        FROM (
          SELECT ss.student_id, AVG(o.grade) as o_grade, AVG(qa.score) as qa_score
          FROM subject_students ss
          LEFT JOIN outputs o ON o.student_id = ss.student_id AND o.subject_id = ?
          LEFT JOIN quiz_attempts qa ON qa.student_id = ss.student_id AND qa.quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)
          WHERE ss.subject_id = ?
          GROUP BY ss.student_id
        ) t,
        (SELECT @dummy := 1) AS vars
        CROSS JOIN (SELECT 1) AS dummy
        WHERE o.grade IS NOT NULL OR qa.score IS NOT NULL`,
        [id, id, id],
        (err, distribution) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          res.json({
            statistics: stats[0],
            distribution: distribution[0]
          });
        }
      );
    }
  );
});

// ===== PROFILE & NOTIFICATIONS =====

// Get teacher profile
router.get('/profile', requireRole('teacher'), (req, res) => {
  const userId = req.headers['x-user-id'];
  
  db.query('SELECT id, firstName, middleName, lastName, email, role, phone FROM users WHERE id = ? AND role = ?', 
    [userId, 'teacher'], 
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.length === 0) return res.status(404).json({ message: 'User not found' });
      res.json(result[0]);
    }
  );
});

// Update teacher profile
router.put('/profile', requireRole('teacher'), async (req, res) => {
  const userId = req.headers['x-user-id'];
  const { firstName, middleName, lastName, email, phone, currentPassword, password } = req.body;
  
  if (!firstName || !lastName || !email) {
    return res.status(400).json({ message: 'firstName, lastName, and email are required' });
  }

  try {
    // Construct full name
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ").trim();
    
    let query, params;
    
    // If password is being updated, verify current password first
    if (password) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }

      // Get user's current password hash
      const userQuery = 'SELECT password FROM users WHERE id = ? AND role = ?';
      db.query(userQuery, [userId, 'teacher'], async (err, results) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        if (results.length === 0) {
          return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const bcrypt = require('bcryptjs');
        const isMatch = await bcrypt.compare(currentPassword, results[0].password);
        
        if (!isMatch) {
          return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 10);
        query = 'UPDATE users SET name = ?, firstName = ?, middleName = ?, lastName = ?, email = ?, phone = ?, password = ? WHERE id = ? AND role = ?';
        params = [fullName, firstName, middleName || '', lastName, email, phone || null, hashedPassword, userId, 'teacher'];
        
        db.query(query, params, (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
          res.json({ message: 'Profile and password updated successfully' });
        });
      });
    } else {
      // Update profile without password
      query = 'UPDATE users SET name = ?, firstName = ?, middleName = ?, lastName = ?, email = ?, phone = ? WHERE id = ? AND role = ?';
      params = [fullName, firstName, middleName || '', lastName, email, phone || null, userId, 'teacher'];
      
      db.query(query, params, (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Database error' });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'Profile updated successfully' });
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all notifications for teacher
router.get('/notifications', requireRole('teacher'), (req, res) => {
  const userId = req.headers['x-user-id'];
  const unreadOnly = req.query.unread === 'true';
  
  let query = 'SELECT * FROM notifications WHERE user_id = ?';
  const params = [userId];
  
  if (unreadOnly) {
    query += ' AND is_read = FALSE';
  }
  
  query += ' ORDER BY created_at DESC LIMIT 50';
  
  db.query(query, params, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(result);
  });
});

// Mark notification as read
router.put('/notifications/:id/read', requireRole('teacher'), (req, res) => {
  const userId = req.headers['x-user-id'];
  const notificationId = req.params.id;
  
  db.query(
    'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
    [notificationId, userId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Notification not found' });
      res.json({ message: 'Notification marked as read' });
    }
  );
});

// Mark all notifications as read
router.put('/notifications/read-all', requireRole('teacher'), (req, res) => {
  const userId = req.headers['x-user-id'];
  
  db.query(
    'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
    [userId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ message: `${result.affectedRows} notifications marked as read` });
    }
  );
});

// Get unread notification count
router.get('/notifications/count', requireRole('teacher'), (req, res) => {
  const userId = req.headers['x-user-id'];
  
  db.query(
    'SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = FALSE',
    [userId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ unread_count: result[0].unread_count });
    }
  );
});

module.exports = router;
