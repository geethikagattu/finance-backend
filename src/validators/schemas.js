// validators/schemas.js
const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["VIEWER", "ANALYST", "ADMIN"]).optional(),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const recordSchema = z.object({
  amount: z
    .any()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Amount must be a positive number",
    })
    .transform((val) => Number(val)),
  type: z.enum(["INCOME", "EXPENSE"], {
    errorMap: () => ({ message: "Type must be INCOME or EXPENSE" }),
  }),
  category: z.string().min(1, "Category is required"),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), {
    message: "Invalid date format",
  }),
  description: z.string().optional(),
});

const updateRecordSchema = recordSchema.partial();

const updateUserSchema = z.object({
  role: z.enum(["VIEWER", "ANALYST", "ADMIN"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  name: z.string().min(2).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  recordSchema,
  updateRecordSchema,
  updateUserSchema,
};
