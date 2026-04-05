// middleware/auth.middleware.js
// Verifies the JWT token on every protected route.
// Attaches the decoded user payload to req.user.

const jwt = require("jsonwebtoken");
const db = require("../db/store");

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check user still exists and is active
    const user = db.users.find((u) => u.id === decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found." });
    }
    if (user.status === "INACTIVE") {
      return res
        .status(403)
        .json({ success: false, message: "Account is inactive." });
    }

    req.user = { id: user.id, email: user.email, role: user.role, name: user.name };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};

module.exports = { authenticate };
