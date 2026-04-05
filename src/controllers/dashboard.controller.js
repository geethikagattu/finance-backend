// controllers/dashboard.controller.js
const db = require("../db/store");

// Helper: get only active (non-deleted) records
const activeRecords = () => db.records.filter((r) => !r.isDeleted);

/**
 * GET /dashboard/summary
 * ALL roles — returns total income, total expenses, and net balance.
 */
const getSummary = (req, res) => {
  try {
    const records = activeRecords();

    const totalIncome = records
      .filter((r) => r.type === "INCOME")
      .reduce((sum, r) => sum + r.amount, 0);

    const totalExpenses = records
      .filter((r) => r.type === "EXPENSE")
      .reduce((sum, r) => sum + r.amount, 0);

    const netBalance = totalIncome - totalExpenses;

    return res.status(200).json({
      success: true,
      data: {
        totalIncome: parseFloat(totalIncome.toFixed(2)),
        totalExpenses: parseFloat(totalExpenses.toFixed(2)),
        netBalance: parseFloat(netBalance.toFixed(2)),
        totalRecords: records.length,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /dashboard/categories
 * ANALYST and ADMIN — returns income and expense totals grouped by category.
 */
const getCategoryBreakdown = (req, res) => {
  try {
    const records = activeRecords();
    const breakdown = {};

    records.forEach((r) => {
      const cat = r.category.toLowerCase();
      if (!breakdown[cat]) {
        breakdown[cat] = { category: r.category, income: 0, expense: 0, net: 0 };
      }
      if (r.type === "INCOME") breakdown[cat].income += r.amount;
      else breakdown[cat].expense += r.amount;
      breakdown[cat].net = breakdown[cat].income - breakdown[cat].expense;
    });

    const result = Object.values(breakdown).map((b) => ({
      ...b,
      income: parseFloat(b.income.toFixed(2)),
      expense: parseFloat(b.expense.toFixed(2)),
      net: parseFloat(b.net.toFixed(2)),
    }));

    // Sort by total activity (income + expense) descending
    result.sort((a, b) => b.income + b.expense - (a.income + a.expense));

    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /dashboard/trends?period=monthly|weekly
 * ANALYST and ADMIN — returns income/expense totals grouped by month or week.
 */
const getTrends = (req, res) => {
  try {
    const { period = "monthly" } = req.query;

    if (!["monthly", "weekly"].includes(period)) {
      return res.status(400).json({
        success: false,
        message: "period must be 'monthly' or 'weekly'.",
      });
    }

    const records = activeRecords();
    const trendsMap = {};

    records.forEach((r) => {
      const date = new Date(r.date);
      let key;

      if (period === "monthly") {
        // Key: "YYYY-MM"
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      } else {
        // Key: "YYYY-W##" (ISO week number)
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const weekNum = Math.ceil(
          ((date - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7
        );
        key = `${date.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
      }

      if (!trendsMap[key]) {
        trendsMap[key] = { period: key, income: 0, expense: 0, net: 0 };
      }

      if (r.type === "INCOME") trendsMap[key].income += r.amount;
      else trendsMap[key].expense += r.amount;
      trendsMap[key].net = trendsMap[key].income - trendsMap[key].expense;
    });

    const result = Object.values(trendsMap)
      .map((t) => ({
        ...t,
        income: parseFloat(t.income.toFixed(2)),
        expense: parseFloat(t.expense.toFixed(2)),
        net: parseFloat(t.net.toFixed(2)),
      }))
      .sort((a, b) => a.period.localeCompare(b.period));

    return res.status(200).json({ success: true, data: result, period });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

/**
 * GET /dashboard/recent?limit=5
 * ALL roles — returns the most recently added records.
 */
const getRecentActivity = (req, res) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 5));

    const recent = activeRecords()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);

    return res.status(200).json({ success: true, data: recent });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { getSummary, getCategoryBreakdown, getTrends, getRecentActivity };
