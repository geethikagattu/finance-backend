// db/store.js
// In-memory store simulating a database.
// In production, replace this with Prisma + SQLite/PostgreSQL.
// The structure mirrors a relational schema: users and financialRecords tables.

const bcrypt = require("bcryptjs");

const db = {
  users: [],
  records: [],
  _userId: 1,
  _recordId: 1,
};

// Seed one default Admin so you can log in right away
(async () => {
  const hashed = await bcrypt.hash("admin123", 10);
  db.users.push({
    id: db._userId++,
    name: "Super Admin",
    email: "admin@finance.com",
    password: hashed,
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
})();

module.exports = db;
