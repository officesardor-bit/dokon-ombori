const PRODUCT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.category_id AS "categoryId",
    COALESCE(c.name, 'Kategoriyasiz') AS "categoryName",
    p.price::float8 AS price,
    p.quantity,
    p.min_limit AS "minLimit",
    p.created_at AS "createdAt",
    p.updated_at AS "updatedAt"
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
`;

const STOCK_LOG_SELECT = `
  SELECT
    s.id,
    s.product_id AS "productId",
    p.name AS "productName",
    s.type,
    s.quantity,
    s.note,
    s.created_at AS "createdAt"
  FROM stock_logs s
  JOIN products p ON p.id = s.product_id
`;

module.exports = {
  PRODUCT_SELECT,
  STOCK_LOG_SELECT,
};
