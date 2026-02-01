const db = require("../db");

// Helper function to create a notification
function createNotification(userId, type, title, description, relatedId, callback) {
  db.query(
    `INSERT INTO notifications (user_id, type, title, description, related_id, is_read) 
     VALUES (?, ?, ?, ?, ?, FALSE)`,
    [userId, type, title, description, relatedId || null],
    callback
  );
}

// Helper to notify teacher of new material submission
function notifyTeacherOfSubmission(teacherId, studentName, materialTitle) {
  createNotification(
    teacherId,
    "submission",
    `New submission from ${studentName}`,
    `${studentName} submitted "${materialTitle}"`,
    null,
    (err) => {
      if (err) console.error("Error creating notification:", err);
    }
  );
}

// Helper to notify teacher of new quiz attempt
function notifyTeacherOfQuizAttempt(teacherId, studentName, quizTitle) {
  createNotification(
    teacherId,
    "quiz_attempt",
    `Quiz attempt by ${studentName}`,
    `${studentName} completed "${quizTitle}"`,
    null,
    (err) => {
      if (err) console.error("Error creating notification:", err);
    }
  );
}

module.exports = {
  createNotification,
  notifyTeacherOfSubmission,
  notifyTeacherOfQuizAttempt,
};
