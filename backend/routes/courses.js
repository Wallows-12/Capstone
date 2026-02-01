const express = require("express");
const router = express.Router();
const db = require("../db");

// --- GET ALL COURSES ---
router.get("/", (req, res) => {
  const { level } = req.query;
  const sql = level
    ? "SELECT * FROM courses WHERE level = ? ORDER BY id DESC"
    : "SELECT * FROM courses ORDER BY id DESC";
  const params = level ? [level] : [];

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// --- ADD COURSE ---
router.post("/add", (req, res) => {
  const { name } = req.body;
  
  if (!name) return res.status(400).json({ message: "Course name required" });
  
  const trimmedName = name.trim();
  
  if (trimmedName.length === 0 || trimmedName.length > 255) {
    return res.status(400).json({ message: "Course name must be between 1 and 255 characters" });
  }

  db.query(
    "INSERT INTO courses (name) VALUES (?)",
    [trimmedName],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
      }
      res.status(201).json({ 
        message: "Course added successfully",
        id: result.insertId 
      });
    }
  );
});

// --- UPDATE COURSE ---
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  
  if (!name) return res.status(400).json({ message: "Course name required" });
  
  const trimmedName = name.trim();
  
  if (trimmedName.length === 0 || trimmedName.length > 255) {
    return res.status(400).json({ message: "Course name must be between 1 and 255 characters" });
  }
  
  db.query(
    "UPDATE courses SET name=? WHERE id=?",
    [trimmedName, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json({ message: "Course updated successfully" });
    }
  );
});

// --- DELETE COURSE ---
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM courses WHERE id=?", [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json({ message: "Course deleted successfully" });
  });
});

module.exports = router;
