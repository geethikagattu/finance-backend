// routes/auth.routes.js
const express = require("express");
const router = express.Router();

const { register, login, getMe } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const { registerSchema, loginSchema } = require("../validators/schemas");

// Public routes
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// Protected: only admins can create accounts with elevated roles
// Regular /register creates VIEWER by default (handled in controller)
// This route lets admins explicitly create ANALYST or ADMIN users
router.post(
  "/register/admin",
  authenticate,
  authorize("ADMIN"),
  validate(registerSchema),
  register
);

// Protected
router.get("/me", authenticate, getMe);

module.exports = router;
