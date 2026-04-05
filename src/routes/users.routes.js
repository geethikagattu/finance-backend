// routes/users.routes.js
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/users.controller");

const { authenticate } = require("../middleware/auth.middleware");
const { authorizeExact } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const { updateUserSchema } = require("../validators/schemas");

// All user management routes — ADMIN only
router.use(authenticate, authorizeExact("ADMIN"));

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.patch("/:id", validate(updateUserSchema), updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
