// routes/records.routes.js
const express = require("express");
const router = express.Router();

const {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} = require("../controllers/records.controller");

const { authenticate } = require("../middleware/auth.middleware");
const { authorize, authorizeExact } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const { recordSchema, updateRecordSchema } = require("../validators/schemas");

// All routes require authentication
router.use(authenticate);

// READ — all roles (VIEWER, ANALYST, ADMIN)
router.get("/", getAllRecords);
router.get("/:id", getRecordById);

// CREATE — ANALYST and ADMIN only
router.post("/", authorize("ANALYST"), validate(recordSchema), createRecord);

// UPDATE — ADMIN only
router.put("/:id", authorizeExact("ADMIN"), validate(updateRecordSchema), updateRecord);

// DELETE (soft) — ADMIN only
router.delete("/:id", authorizeExact("ADMIN"), deleteRecord);

module.exports = router;
