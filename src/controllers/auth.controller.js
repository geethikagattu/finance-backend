// controllers/auth.controller.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/store");

/**
 * POST /auth/register
 * Creates a new user. Default role is VIEWER unless specified.
 * Only ADMIN users can create ADMIN or ANALYST accounts (enforced in route).
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role = "VIEWER" } = req.body;

    // Check duplicate email
    const exists = db.users.find((u) => u.email === email);
    if (exists) {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      id: db._userId++,
      name,
      email,
      password: hashed,
      role,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.users.push(newUser);

    const { password: _, ...userWithoutPassword } = newUser;
    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: userWithoutPassword,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * POST /auth/login
 * Authenticates a user and returns a JWT token.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db.users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    if (user.status === "INACTIVE") {
      return res.status(403).json({ success: false, message: "Account is inactive. Contact admin." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    const { password: _, ...userWithoutPassword } = user;
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: { token, user: userWithoutPassword },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = (req, res) => {
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  const { password: _, ...userWithoutPassword } = user;
  return res.status(200).json({ success: true, data: userWithoutPassword });
};

module.exports = { register, login, getMe };
