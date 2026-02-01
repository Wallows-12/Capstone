const express = require("express");
const router = express.Router();
const db = require("../db");
const requireRole = require("../middleware/requireRole");
const { logActivity } = require("../helpers/activityLogger");

// All learner routes require learner role
router.use(requireRole("learner"));

// Submit an output (assignment)
router.post('/subjects/:id/outputs', (req, res) => {
  const { id } = req.params; // subject_id
  const { title, content, file_url } = req.body;
  const studentId = req.headers['x-user-id'];

  if (!studentId) return res.status(401).json({ message: 'User ID is required' });
  if (!title) return res.status(400).json({ message: 'Title is required' });

  // Ensure subject exists
  db.query('SELECT id FROM subjects WHERE id = ?', [id], (err, subs) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (subs.length === 0) return res.status(404).json({ message: 'Subject not found' });

    // Verify student is enrolled
    db.query('SELECT id FROM subject_students WHERE subject_id = ? AND student_id = ?', [id, studentId], (err, enroll) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (enroll.length === 0) return res.status(403).json({ message: 'Student not enrolled in this subject' });

      db.query(
        'INSERT INTO outputs (subject_id, student_id, title, content, file_url, status, submitted_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
        [id, studentId, title.trim(), content ? content.trim() : '', file_url || '', 'submitted'],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          // Log activity
          db.query('SELECT title FROM subjects WHERE id = ?', [id], (e2, subs) => {
            const subjectName = subs && subs.length > 0 ? subs[0].title : `Subject ${id}`;
            logActivity(studentId, 'learner', 'created', 'output', result.insertId, title.trim(), `Submitted output "${title.trim()}" for ${subjectName}`, null);
          });
          res.status(201).json({ message: 'Output submitted', id: result.insertId });
        }
      );
    });
  });
});

// Start a quiz attempt (idempotent for one attempt per quiz per student)
router.post('/subjects/:id/quizzes/:quizId/attempts', (req, res) => {
  const { id, quizId } = req.params;
  const studentId = req.headers['x-user-id'];

  if (!studentId) return res.status(401).json({ message: 'User ID is required' });

  // Ensure quiz belongs to subject
  db.query('SELECT id FROM quizzes WHERE id = ? AND subject_id = ?', [quizId, id], (err, quizzes) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (quizzes.length === 0) return res.status(404).json({ message: 'Quiz not found' });

    // Create attempt if not exists
    db.query(
      'INSERT INTO quiz_attempts (quiz_id, student_id, status, started_at) VALUES (?, ?, ?, NOW())',
      [quizId, studentId, 'in_progress'],
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            // Fetch existing attempt
            db.query('SELECT id, status FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?', [quizId, studentId], (e2, att) => {
              if (e2) return res.status(500).json({ message: 'Database error' });
              return res.json({ message: 'Attempt already exists', id: att[0].id, status: att[0].status });
            });
          } else {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
        } else {
          // Log activity for new attempt
          db.query('SELECT q.title, s.title AS subject FROM quizzes q JOIN subjects s ON q.subject_id = s.id WHERE q.id = ?', [quizId], (e2, qz) => {
            if (qz && qz.length > 0) {
              const quizTitle = qz[0].title;
              const subjectName = qz[0].subject;
              logActivity(studentId, 'learner', 'started', 'quiz_attempt', result.insertId, quizTitle, `Started quiz "${quizTitle}" in ${subjectName}`, null);
            }
          });
          res.status(201).json({ message: 'Attempt started', id: result.insertId });
        }
      }
    );
  });
});

// Submit or update an answer within an attempt
router.post('/subjects/:id/quizzes/:quizId/attempts/:attemptId/answers', (req, res) => {
  const { id, quizId, attemptId } = req.params;
  const { question_id, answer_text, selected_option_id } = req.body;
  const studentId = req.headers['x-user-id'];

  if (!studentId) return res.status(401).json({ message: 'User ID is required' });
  if (!question_id) return res.status(400).json({ message: 'question_id is required' });

  // Verify attempt belongs to quiz and subject and user
  db.query(
    'SELECT qa.id FROM quiz_attempts qa JOIN quizzes q ON qa.quiz_id = q.id WHERE qa.id = ? AND q.id = ? AND q.subject_id = ? AND qa.student_id = ?',
    [attemptId, quizId, id, studentId],
    (err, attempts) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (attempts.length === 0) return res.status(404).json({ message: 'Attempt not found' });

      // Get question points and type
      db.query('SELECT id, question_type, points FROM quiz_questions WHERE id = ? AND quiz_id = ?', [question_id, quizId], (err, qs) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        if (qs.length === 0) return res.status(404).json({ message: 'Question not found' });
        const question = qs[0];

        // Determine correctness and points earned (for MC/TF)
        const handleUpsert = (isCorrect, pointsEarned) => {
          // Upsert pattern: try update then insert if not exists
          db.query(
            'UPDATE student_answers SET answer_text = ?, selected_option_id = ?, is_correct = ?, points_earned = ? WHERE attempt_id = ? AND question_id = ?',
            [answer_text || null, selected_option_id || null, isCorrect, pointsEarned, attemptId, question_id],
            (err, result) => {
              if (err) return res.status(500).json({ message: 'Database error' });
              if (result.affectedRows > 0) return res.json({ message: 'Answer updated', is_correct: isCorrect, points_earned: pointsEarned });
              db.query(
                'INSERT INTO student_answers (attempt_id, question_id, answer_text, selected_option_id, is_correct, points_earned) VALUES (?, ?, ?, ?, ?, ?)',
                [attemptId, question_id, answer_text || null, selected_option_id || null, isCorrect, pointsEarned],
                (err2) => {
                  if (err2) return res.status(500).json({ message: 'Database error' });
                  return res.status(201).json({ message: 'Answer recorded', is_correct: isCorrect, points_earned: pointsEarned });
                }
              );
            }
          );
        };

        if (question.question_type === 'multiple_choice' || question.question_type === 'true_false') {
          if (!selected_option_id) return res.status(400).json({ message: 'selected_option_id is required for this question type' });
          db.query('SELECT is_correct FROM quiz_options WHERE id = ? AND question_id = ?', [selected_option_id, question_id], (err, opts) => {
            if (err) return res.status(500).json({ message: 'Database error' });
            if (opts.length === 0) return res.status(400).json({ message: 'Invalid option for question' });
            const isCorrect = !!opts[0].is_correct;
            const pointsEarned = isCorrect ? Number(question.points || 1) : 0;
            handleUpsert(isCorrect, pointsEarned);
          });
        } else {
          // short_answer: store without auto-grading
          handleUpsert(null, 0);
        }
      });
    }
  );
});

// Submit attempt (finalize and compute total score)
router.put('/subjects/:id/quizzes/:quizId/attempts/:attemptId/submit', (req, res) => {
  const { id, quizId, attemptId } = req.params;
  const studentId = req.headers['x-user-id'];
  if (!studentId) return res.status(401).json({ message: 'User ID is required' });

  // Ensure attempt is valid for this student/quiz/subject
  db.query(
    'SELECT qa.id FROM quiz_attempts qa JOIN quizzes q ON qa.quiz_id = q.id WHERE qa.id = ? AND q.id = ? AND q.subject_id = ? AND qa.student_id = ?',
    [attemptId, quizId, id, studentId],
    (err, attempts) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (attempts.length === 0) return res.status(404).json({ message: 'Attempt not found' });

      // Compute total score
      db.query('SELECT COALESCE(SUM(points_earned), 0) AS total FROM student_answers WHERE attempt_id = ?', [attemptId], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        const total = Number(rows[0].total || 0);
        db.query('UPDATE quiz_attempts SET score = ?, status = ?, submitted_at = NOW() WHERE id = ?', [total, 'submitted', attemptId], (err2) => {
          if (err2) return res.status(500).json({ message: 'Database error' });
          // Log activity
          db.query('SELECT q.title, s.title AS subject FROM quiz_attempts qa JOIN quizzes q ON qa.quiz_id = q.id JOIN subjects s ON q.subject_id = s.id WHERE qa.id = ?', [attemptId], (e3, qz) => {
            if (qz && qz.length > 0) {
              const quizTitle = qz[0].title;
              const subjectName = qz[0].subject;
              logActivity(studentId, 'learner', 'submitted', 'quiz_attempt', attemptId, quizTitle, `Submitted quiz "${quizTitle}" with score ${total} in ${subjectName}`, null);
            }
          });
          res.json({ message: 'Attempt submitted', score: total });
        });
      });
    }
  );
});

module.exports = router;
