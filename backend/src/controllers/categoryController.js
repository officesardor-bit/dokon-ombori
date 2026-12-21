const pool = require('../config/db');

async function getCategories(req, res, next) {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.created_at AS "createdAt",
        COUNT(p.id)::int AS "productCount"
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const rawName = req.body?.name;
    const name = typeof rawName === 'string' ? rawName.trim() : '';

    if (!name) {
      return res.status(400).json({
        message: 'Kategoriya nomi kiritilishi shart',
      });
    }

    if (name.length > 120) {
      return res.status(400).json({
        message: 'Kategoriya nomi 120 belgidan oshmasligi kerak',
      });
    }

    const result = await pool.query(
      `
      INSERT INTO categories (name)
      VALUES ($1)
      RETURNING id, name, created_at AS "createdAt"
      `,
      [name]
    );

    res.status(201).json({
      ...result.rows[0],
      productCount: 0,
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        message: 'Bu nomdagi kategoriya allaqachon mavjud',
      });
    }
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Noto'g'ri kategoriya ID raqami",
      });
    }

    const result = await pool.query(
      `DELETE FROM categories WHERE id = $1 RETURNING id, name`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Kategoriya topilmadi',
      });
    }

    res.json({
      message: "Kategoriya muvaffaqiyatli o'chirildi",
      id: result.rows[0].id,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};
