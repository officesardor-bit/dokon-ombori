const pool = require('../config/db');
const { PRODUCT_SELECT, STOCK_LOG_SELECT } = require('../constants/sqlFragments');

async function getDashboard(req, res, next) {
  try {
    const [
      summaryResult,
      todayLogsResult,
      lowStockProductsResult,
      recentLogsResult,
    ] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*)::int AS "totalProducts",
          COALESCE(SUM(price * quantity), 0)::float8 AS "totalValue",
          COUNT(*) FILTER (WHERE quantity <= min_limit)::int AS "lowStockCount"
        FROM products
      `),
      pool.query(`
        SELECT COUNT(*)::int AS "todayLogsCount"
        FROM stock_logs
        WHERE created_at >= CURRENT_DATE
          AND created_at < CURRENT_DATE + INTERVAL '1 day'
      `),
      pool.query(`
        ${PRODUCT_SELECT}
        WHERE p.quantity <= p.min_limit
        ORDER BY p.quantity ASC, p.id ASC
      `),
      pool.query(`
        ${STOCK_LOG_SELECT}
        ORDER BY s.created_at DESC, s.id DESC
        LIMIT 5
      `),
    ]);

    const summary = summaryResult.rows[0];
    const todayLogs = todayLogsResult.rows[0];

    res.json({
      totalProducts: summary.totalProducts,
      totalValue: summary.totalValue,
      lowStockCount: summary.lowStockCount,
      todayLogsCount: todayLogs.todayLogsCount,
      lowStockProducts: lowStockProductsResult.rows,
      recentLogs: recentLogsResult.rows,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
};
