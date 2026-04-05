// middleware/validate.middleware.js
// Generic Zod validation middleware.
// Usage: validate(schema) wraps any Zod schema into an Express middleware.

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    // Zod v3 uses .issues; older builds expose .errors — handle both
    const issues = result.error.issues ?? result.error.errors ?? [];
    const errors = issues.map((e) => ({
      field: Array.isArray(e.path) && e.path.length > 0 ? e.path.join(".") : "input",
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }
  req.body = result.data;
  next();
};

module.exports = { validate };
