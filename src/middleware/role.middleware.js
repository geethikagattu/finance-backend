// middleware/role.middleware.js
// Role-based access control (RBAC).
// Usage: authorize("ADMIN") or authorize("ADMIN", "ANALYST")
// Role hierarchy: ADMIN > ANALYST > VIEWER

const ROLE_HIERARCHY = {
  VIEWER: 1,
  ANALYST: 2,
  ADMIN: 3,
};

/**
 * authorize(...roles) — only users with one of the listed roles can proceed.
 * Example: router.post("/records", authenticate, authorize("ADMIN", "ANALYST"), handler)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated." });
    }

    const userRoleLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const hasAccess = allowedRoles.some(
      (role) => userRoleLevel >= ROLE_HIERARCHY[role]
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

/**
 * authorizeExact(...roles) — user must have EXACTLY one of these roles.
 * Used when you don't want hierarchy (e.g. ADMIN-only actions).
 */
const authorizeExact = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user?.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires: ${allowedRoles.join(" or ")}.`,
      });
    }
    next();
  };
};

module.exports = { authorize, authorizeExact };
