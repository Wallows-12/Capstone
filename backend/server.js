require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
const userRoutes = require("./routes/users");

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/courses", require("./routes/courses"));

app.use("/api/subjects", require("./routes/subjects"));

// Teacher-specific routes (protected by simple role middleware)
app.use('/api/teacher', require('./routes/teacher'));
app.use('/api/admin', require('./routes/admin'));

// Learner-specific routes
app.use('/api/learner', require('./routes/learner'));

// Test database connection using promise wrapper
db.promise()
  .query("SELECT 1")
  .then(() => console.log("✅ Connected to MySQL"))
  .catch((err) => console.error("❌ Failed to connect to MySQL:", err));

app.get("/", (req, res) => res.json({ message: "VirtuALS Backend is running!" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
