// controllers/users.controller.js
const db = require("../db/store");

/**
 * GET /users
 * ADMIN only — returns all users (passwords excluded).
 */
const getAllUsers = (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);
  return res.status(200).json({
    success: true,
    data: users,
    total: users.length,
  });
};

/**
 * GET /users/:id
 * ADMIN only — returns a single user by ID.
 */
const getUserById = (req, res) => {
  const id = parseInt(req.params.id);
  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }
  const { password, ...userWithoutPassword } = user;
  return res.status(200).json({ success: true, data: userWithoutPassword });
};

/**
 * PATCH /users/:id
 * ADMIN only — update role, status, or name of a user.
 */
const updateUser = (req, res) => {
  const id = parseInt(req.params.id);
  const userIndex = db.users.findIndex((u) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  // Prevent admin from deactivating themselves
  if (id === req.user.id && req.body.status === "INACTIVE") {
    return res.status(400).json({ success: false, message: "You cannot deactivate your own account." });
  }

  const { role, status, name } = req.body;
  const user = db.users[userIndex];

  if (role) user.role = role;
  if (status) user.status = status;
  if (name) user.name = name;
  user.updatedAt = new Date().toISOString();

  const { password, ...userWithoutPassword } = user;
  return res.status(200).json({
    success: true,
    message: "User updated successfully.",
    data: userWithoutPassword,
  });
};

/**
 * DELETE /users/:id
 * ADMIN only — removes a user permanently.
 * Admins cannot delete themselves.
 */
const deleteUser = (req, res) => {
  const id = parseInt(req.params.id);

  if (id === req.user.id) {
    return res.status(400).json({ success: false, message: "You cannot delete your own account." });
  }

  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  db.users.splice(index, 1);
  return res.status(200).json({ success: true, message: "User deleted successfully." });
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
