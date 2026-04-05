// routes/dashboard.routes.js
const express = require("express");
const router = express.Router();

const {
  getSummary,
  getCategoryBreakdown,
  getTrends,
  getRecentActivity,
} = require("../controllers/dashboard.controller");

const { authenticate } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

// All dashboard routes require authentication
router.use(authenticate);

// Summary and recent — all roles
router.get("/summary", getSummary);
router.get("/recent", getRecentActivity);

// Advanced analytics — ANALYST and ADMIN only
router.get("/categories", authorize("ANALYST"), getCategoryBreakdown);
router.get("/trends", authorize("ANALYST"), getTrends);

module.exports = router;
