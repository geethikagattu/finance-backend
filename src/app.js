// app.js — main entry point
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/users.routes");
const recordRoutes = require("./routes/records.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Finance Backend is running.",
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/records", recordRoutes);
app.use("/dashboard", dashboardRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found.`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "An unexpected error occurred.",
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Finance Backend running on http://localhost:${PORT}`);
  console.log(`\n📋 Default Admin Credentials:`);
  console.log(`   Email:    admin@finance.com`);
  console.log(`   Password: admin123`);
  console.log(`\n📌 Available Routes:`);
  console.log(`   POST   /auth/register`);
  console.log(`   POST   /auth/login`);
  console.log(`   GET    /auth/me`);
  console.log(`   GET    /users              [ADMIN]`);
  console.log(`   PATCH  /users/:id          [ADMIN]`);
  console.log(`   DELETE /users/:id          [ADMIN]`);
  console.log(`   GET    /records            [ALL]`);
  console.log(`   POST   /records            [ANALYST, ADMIN]`);
  console.log(`   PUT    /records/:id        [ADMIN]`);
  console.log(`   DELETE /records/:id        [ADMIN]`);
  console.log(`   GET    /dashboard/summary  [ALL]`);
  console.log(`   GET    /dashboard/recent   [ALL]`);
  console.log(`   GET    /dashboard/categories [ANALYST, ADMIN]`);
  console.log(`   GET    /dashboard/trends   [ANALYST, ADMIN]`);
});

module.exports = app;
