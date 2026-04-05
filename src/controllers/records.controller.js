// controllers/records.controller.js
const db = require("../db/store");

/**
 * GET /records
 * ALL roles — returns financial records with optional filters.
 * Filters: type, category, startDate, endDate, page, limit
 * Viewers and Analysts see all records; soft-deleted records are hidden.
 */
const getAllRecords = (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

    let records = db.records.filter((r) => !r.isDeleted);

    // Filter by type (INCOME / EXPENSE)
    if (type) {
      const upperType = type.toUpperCase();
      if (!["INCOME", "EXPENSE"].includes(upperType)) {
        return res.status(400).json({ success: false, message: "type must be INCOME or EXPENSE." });
      }
      records = records.filter((r) => r.type === upperType);
    }

    // Filter by category (case-insensitive)
    if (category) {
      records = records.filter((r) =>
        r.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    // Filter by date range
    if (startDate) {
      const start = new Date(startDate);
      if (isNaN(start)) return res.status(400).json({ success: false, message: "Invalid startDate." });
      records = records.filter((r) => new Date(r.date) >= start);
    }
    if (endDate) {
      const end = new Date(endDate);
      if (isNaN(end)) return res.status(400).json({ success: false, message: "Invalid endDate." });
      // Include entire end day
      end.setHours(23, 59, 59, 999);
      records = records.filter((r) => new Date(r.date) <= end);
    }

    // Sort newest first
    records.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const total = records.length;
    const totalPages = Math.ceil(total / limitNum);
    const paginated = records.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /records/:id
 * ALL roles — returns a single record by ID.
 */
const getRecordById = (req, res) => {
  const id = parseInt(req.params.id);
  const record = db.records.find((r) => r.id === id && !r.isDeleted);
  if (!record) {
    return res.status(404).json({ success: false, message: "Record not found." });
  }
  return res.status(200).json({ success: true, data: record });
};

/**
 * POST /records
 * ADMIN and ANALYST only — creates a new financial record.
 */
const createRecord = (req, res) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const newRecord = {
      id: db._recordId++,
      amount,
      type,
      category,
      date: new Date(date).toISOString(),
      description: description || null,
      isDeleted: false,
      userId: req.user.id,
      createdBy: req.user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.records.push(newRecord);

    return res.status(201).json({
      success: true,
      message: "Record created successfully.",
      data: newRecord,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * PUT /records/:id
 * ADMIN only — fully or partially updates a record.
 */
const updateRecord = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const index = db.records.findIndex((r) => r.id === id && !r.isDeleted);

    if (index === -1) {
      return res.status(404).json({ success: false, message: "Record not found." });
    }

    const record = db.records[index];
    const { amount, type, category, date, description } = req.body;

    if (amount !== undefined) record.amount = amount;
    if (type !== undefined) record.type = type;
    if (category !== undefined) record.category = category;
    if (date !== undefined) record.date = new Date(date).toISOString();
    if (description !== undefined) record.description = description;
    record.updatedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      message: "Record updated successfully.",
      data: record,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * DELETE /records/:id
 * ADMIN only — soft deletes a record (sets isDeleted = true).
 * Soft delete means data is preserved in the store but hidden from all queries.
 */
const deleteRecord = (req, res) => {
  const id = parseInt(req.params.id);
  const record = db.records.find((r) => r.id === id && !r.isDeleted);

  if (!record) {
    return res.status(404).json({ success: false, message: "Record not found." });
  }

  record.isDeleted = true;
  record.updatedAt = new Date().toISOString();

  return res.status(200).json({
    success: true,
    message: "Record deleted successfully (soft delete).",
  });
};

module.exports = {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
};
