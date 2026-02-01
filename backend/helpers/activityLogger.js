const db = require("../db");

/**
 * Log an activity to the activity_logs table
 * @param {number} actorId - User ID performing the action
 * @param {string} actorRole - User role (admin, teacher, learner)
 * @param {string} action - Action type: created, updated, deleted, enrolled, submitted, graded
 * @param {string} entityType - Entity type: user, subject, material, output, quiz, enrollment
 * @param {number} entityId - ID of the entity being acted upon
 * @param {string} entityName - Name/title of the entity
 * @param {string} description - Optional description of the action
 * @param {number} relatedUserId - Optional ID of a related user (e.g., student being enrolled)
 * @param {function} callback - Optional callback(err, result)
 */
function logActivity(actorId, actorRole, action, entityType, entityId, entityName, description, relatedUserId, callback) {
  if (!callback) callback = () => {}; // Prevent crashes if callback is not provided

  const query = `
    INSERT INTO activity_logs 
    (actor_id, actor_role, action, entity_type, entity_id, entity_name, description, related_user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.query(
    query,
    [actorId, actorRole, action, entityType, entityId, entityName, description || null, relatedUserId || null],
    (err, result) => {
      if (err) {
        console.error(`[ActivityLog] Error logging ${action} on ${entityType}:`, err);
      }
      callback(err, result);
    }
  );
}

module.exports = {
  logActivity,
};
