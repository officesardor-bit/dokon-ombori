const pool = require('../config/db');
const { PRODUCT_SELECT, STOCK_LOG_SELECT } = require('../constants/sqlFragments');

async function getStockLogs(req, res, next) {
  try {
    const { type } = req.query;
    const params = [];
    let whereClause = '';

    if (type !== undefined && type !== '' && type !== 'all') {
      if (type !== 'in' && type !== 'out') {
        return res.status(400).json({
          message: "Noto'g'ri harakat turi. Faqat 'in' yoki 'out' bo'lishi mumkin",
        });
      }
      params.push(type);
      whereClause = 'WHERE s.type = $1';
    }

    const result = await pool.query(
      `
      ${STOCK_LOG_SELECT}
      ${whereClause}
      ORDER BY s.created_at DESC, s.id DESC
      `,
      params
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function createStockLog(req, res, next) {
  const rawProductId = req.body?.product_id ?? req.body?.productId;
  const productId = Number(rawProductId);
  const type = req.body?.type;
  const quantity = Number(req.body?.quantity);
  const note =
    typeof req.body?.note === 'string' && req.body.note.trim() !== ''
      ? req.body.note.trim()
      : null;

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      message: "To'g'ri mahsulot ID raqamini kiriting",
    });
  }

  if (type !== 'in' && type !== 'out') {
    return res.status(400).json({
      message: "Harakat turi 'in' (kirim) yoki 'out' (chiqim) bo'lishi shart",
    });
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      message: "Miqdor 0 dan katta butun son bo'lishi kerak",
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Parallel chiqimlarda poyga (race condition) bo'lmasligi uchun qatorni bloklaymiz
    const productResult = await client.query(
      `
      SELECT id, name, quantity
      FROM products
      WHERE id = $1
      FOR UPDATE
      `,
      [productId]
    );

    if (productResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        message: 'Mahsulot topilmadi',
      });
    }

    const currentProduct = productResult.rows[0];

    if (type === 'out' && currentProduct.quantity < quantity) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        message: `Omborda yetarli qoldiq yo'q. Hozirgi qoldiq: ${currentProduct.quantity}`,
      });
    }

    const updatedQuantity =
      type === 'in'
        ? currentProduct.quantity + quantity
        : currentProduct.quantity - quantity;

    await client.query(
      `
      UPDATE products
      SET quantity = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      `,
      [updatedQuantity, productId]
    );

    const logInsertResult = await client.query(
      `
      INSERT INTO stock_logs (product_id, type, quantity, note)
      VALUES ($1, $2, $3, $4)
      RETURNING
        id,
        product_id AS "productId",
        type,
        quantity,
        note,
        created_at AS "createdAt"
      `,
      [productId, type, quantity, note]
    );

    const updatedProductResult = await client.query(
      `${PRODUCT_SELECT} WHERE p.id = $1`,
      [productId]
    );

    await client.query('COMMIT');

    const updatedProduct = updatedProductResult.rows[0];
    const createdLog = {
      ...logInsertResult.rows[0],
      productName: updatedProduct.name,
    };

    res.status(201).json({
      product: updatedProduct,
      log: createdLog,
    });
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Rollback xatosini e'tiborsiz qoldiramiz
    }
    next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getStockLogs,
  createStockLog,
};
