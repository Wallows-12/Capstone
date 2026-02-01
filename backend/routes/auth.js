const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const db = require("../db");

// ======================================================
// 📌 LOGIN
// ======================================================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(401).json({ message: "Invalid email or password" });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    // Remove password before sending
    delete user.password;

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role || "learner",
        lrn: user.lrn || "",
        level: user.level || null,
        course_id: user.course_id || null,
      },
    });
  });
});

module.exports = router;

// ======================================================
// 📌 LOGOUT (client-side sessions currently handled in frontend)
// ======================================================
router.post("/logout", (req, res) => {
  // No server-side session to destroy in current setup.
  // Keep this endpoint so frontend can call it and future session logic can be added here.
  res.json({ message: "Logged out" });
});
