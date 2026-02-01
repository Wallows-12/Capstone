const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const db = require("../db");
const { logActivity } = require("../helpers/activityLogger");

// ======================================================
// 📌 GET ALL USERS
// ======================================================
router.get("/", (req, res) => {
  const query = `
    SELECT 
      id, lrn, firstName, middleName, lastName, email, role, level, course_id,
      DATE_FORMAT(birthday, '%Y-%m-%d') as birthday, gender, 
      address, parentName, parentPhone, phone
    FROM users
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// ======================================================
// 📌 GET USER BY ID
// ======================================================
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT id, lrn, firstName, middleName, lastName, DATE_FORMAT(birthday, '%Y-%m-%d') as birthday, 
           gender, email, phone, address, parentName, parentPhone, role, level, course_id
    FROM users
    WHERE id = ?
  `;
  db.query(query, [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(results[0]);
  });
});

// ======================================================
// 📌 ADD USER
// ======================================================
router.post("/add", async (req, res) => {
  const {
    lrn, firstName, middleName, lastName, birthday, gender,
    email, phone, address, parentName, parentPhone, password, role, level, course_id,
  } = req.body;

  const roleToUse = role || "learner";

  // Validation: teachers don't require LRN or contact fields
  if (roleToUse === "teacher") {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "Required fields are missing for teacher" });
    }
  } else {
    if (!lrn || !firstName || !lastName || !birthday || !gender || !email || !phone || !address || !password) {
      return res.status(400).json({ message: "Required fields are missing" });
    }
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Construct full name from firstName, middleName, lastName
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ").trim();

    const query = `
      INSERT INTO users 
      (name, lrn, firstName, middleName, lastName, birthday, gender, email, phone, address, parentName, parentPhone, password, role, level, course_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      fullName,
      // For teachers, store null for LRN and other student-only fields
      roleToUse === "teacher" ? null : lrn,
      firstName,
      middleName || "",
      lastName,
      roleToUse === "teacher" ? null : birthday,
      roleToUse === "teacher" ? null : gender,
      email || "",
      roleToUse === "teacher" ? null : phone,
      roleToUse === "teacher" ? "" : address,
      roleToUse === "teacher" ? "" : (parentName || ""),
      roleToUse === "teacher" ? "" : (parentPhone || ""),
      hashedPassword,
      roleToUse,
      roleToUse === "teacher" ? null : (level || null),
      roleToUse === "teacher" ? null : (course_id || null),
    ];

    db.query(query, values, (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ message: "Email already exists" });
        return res.status(500).json({ message: "Database error" });
      }
      // Log the user creation (admin user ID - for now use 1 as fallback)
      const adminId = req.headers['x-user-id'] || 1;
      logActivity(adminId, "admin", "created", "user", result.insertId, fullName, `Created ${roleToUse} account`, null);
      res.status(201).json({ message: "User created successfully!", id: result.insertId });
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// 📌 UPDATE USER
// ======================================================
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  if (!updates || Object.keys(updates).length === 0) return res.status(400).json({ message: "No fields to update" });

  try {
    // If any name field is being updated, we need to reconstruct the full name
    if (updates.firstName || updates.middleName || updates.lastName) {
      // Get current user data to merge with updates
      db.query("SELECT firstName, middleName, lastName FROM users WHERE id = ?", [id], async (err, results) => {
        if (err) return res.status(500).json({ message: "Database error" });
        if (results.length === 0) return res.status(404).json({ message: "User not found" });

        const currentUser = results[0];
        const firstName = updates.firstName || currentUser.firstName;
        const middleName = updates.middleName !== undefined ? updates.middleName : currentUser.middleName;
        const lastName = updates.lastName || currentUser.lastName;

        // Construct full name
        updates.name = [firstName, middleName, lastName].filter(Boolean).join(" ").trim();

        await performUpdate(updates, id, res);
      });
    } else {
      await performUpdate(updates, id, res);
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

async function performUpdate(updates, id, res) {
  let query = "UPDATE users SET ";
  const values = [];

  // Hash password if provided
  if (updates.password) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }

  Object.keys(updates).forEach((key, idx) => {
    query += `${key}=?${idx < Object.keys(updates).length - 1 ? "," : ""} `;
    values.push(updates[key]);
  });

  query += "WHERE id=?";
  values.push(id);

  db.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

    const adminId = req.headers['x-user-id'] || 1;
    logActivity(adminId, "admin", "updated", "user", id, `User ${id}`, "Updated user details", null);
    res.json({
      message: updates.password ? "User updated + password changed!" : "User updated successfully!",
    });
  });
}

// ======================================================
// 📌 DELETE USER
// ======================================================
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  // First, fetch user details so we can return who was deleted and log a descriptive entry
  db.query(
    "SELECT id, lrn, firstName, middleName, lastName, email, role FROM users WHERE id = ?",
    [id],
    (selectErr, selectResults) => {
      if (selectErr) return res.status(500).json({ message: "Database error" });
      if (!selectResults || selectResults.length === 0) return res.status(404).json({ message: "User not found" });

      const u = selectResults[0];
      const fullName = [u.firstName, u.middleName, u.lastName].filter(Boolean).join(" ") || u.email || `User ${u.id}`;

      const query = "DELETE FROM users WHERE id = ?";
      db.query(query, [id], (err, result) => {
        if (err) return res.status(500).json({ message: "Database error" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

        const adminId = req.headers["x-user-id"] || 1;
        const adminRole = req.headers["x-user-role"] || "admin";
        // Log deletion with the full name/email for clarity
        logActivity(adminId, adminRole, "deleted", "user", u.id, fullName, `Deleted user ${fullName} (${u.email})`, null);

        res.json({ message: "User deleted successfully!", deleted: { id: u.id, fullName, email: u.email, role: u.role } });
      });
    }
  );
});

module.exports = router;
