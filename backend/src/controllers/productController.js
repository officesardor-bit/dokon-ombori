const pool = require('../config/db');
const { PRODUCT_SELECT } = require('../constants/sqlFragments');

function validateProductBody(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name) {
    return { error: 'Mahsulot nomi kiritilishi shart' };
  }
  if (name.length > 200) {
    return { error: 'Mahsulot nomi 200 belgidan oshmasligi kerak' };
  }

  const rawCategoryId = body?.category_id ?? body?.categoryId;
  let categoryId = null;
  if (rawCategoryId !== undefined && rawCategoryId !== null && rawCategoryId !== '') {
    const parsedCatId = Number(rawCategoryId);
    if (!Number.isInteger(parsedCatId) || parsedCatId <= 0) {
      return { error: "Noto'g'ri kategoriya ID raqami" };
    }
    categoryId = parsedCatId;
  }

  const price = Number(body?.price);
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Narx 0 dan kichik bo'lmagan to'g'ri son bo'lishi kerak" };
  }

  const rawQuantity = body?.quantity ?? 0;
  const quantity = Number(rawQuantity);
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { error: "Qoldiq miqdori manfiy bo'lmagan butun son bo'lishi kerak" };
  }

  const rawMinLimit = body?.min_limit ?? body?.minLimit ?? 5;
  const minLimit = Number(rawMinLimit);
  if (!Number.isInteger(minLimit) || minLimit < 0) {
    return { error: "Minimal limit manfiy bo'lmagan butun son bo'lishi kerak" };
  }

  return {
    data: { name, categoryId, price, quantity, minLimit },
  };
}

async function getProductWithCategory(id) {
  const result = await pool.query(`${PRODUCT_SELECT} WHERE p.id = $1`, [id]);
  return result.rows[0] || null;
}

async function getProducts(req, res, next) {
  try {
    const { search, category_id, categoryId, low_stock, lowStock } = req.query;
    const conditions = [];
    const params = [];

    if (typeof search === 'string' && search.trim() !== '') {
      params.push(`%${search.trim()}%`);
      conditions.push(`p.name ILIKE $${params.length}`);
    }

    const catFilter = category_id ?? categoryId;
    if (catFilter !== undefined && catFilter !== '' && catFilter !== 'all') {
      const parsedCatId = Number(catFilter);
      if (!Number.isInteger(parsedCatId) || parsedCatId <= 0) {
        return res.status(400).json({
          message: "Noto'g'ri category_id parametri",
        });
      }
      params.push(parsedCatId);
      conditions.push(`p.category_id = $${params.length}`);
    }

    const lowStockFlag = low_stock ?? lowStock;
    if (lowStockFlag === 'true' || lowStockFlag === '1') {
      conditions.push(`p.quantity <= p.min_limit`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `${PRODUCT_SELECT} ${whereClause} ORDER BY p.id DESC`,
      params
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const { error, data } = validateProductBody(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const insertResult = await pool.query(
      `
      INSERT INTO products (name, category_id, price, quantity, min_limit)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
      `,
      [data.name, data.categoryId, data.price, data.quantity, data.minLimit]
    );

    const created = await getProductWithCategory(insertResult.rows[0].id);
    res.status(201).json(created);
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({
        message: "Ko'rsatilgan kategoriya topilmadi",
      });
    }
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Noto'g'ri mahsulot ID raqami",
      });
    }

    const { error, data } = validateProductBody(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const updateResult = await pool.query(
      `
      UPDATE products
      SET
        name = $1,
        category_id = $2,
        price = $3,
        quantity = $4,
        min_limit = $5,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING id
      `,
      [data.name, data.categoryId, data.price, data.quantity, data.minLimit, id]
    );

    if (updateResult.rowCount === 0) {
      return res.status(404).json({
        message: 'Mahsulot topilmadi',
      });
    }

    const updated = await getProductWithCategory(id);
    res.json(updated);
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({
        message: "Ko'rsatilgan kategoriya topilmadi",
      });
    }
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Noto'g'ri mahsulot ID raqami",
      });
    }

    const result = await pool.query(
      `DELETE FROM products WHERE id = $1 RETURNING id`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Mahsulot topilmadi',
      });
    }

    res.json({
      message: "Mahsulot muvaffaqiyatli o'chirildi",
      id: result.rows[0].id,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
