const db = require("../config/db");

// دریافت محصولات فعال
const getActiveProducts = async () => {
  const [products] = await db.query(`
    SELECT
  p.id,
  p.name,
  p.description,
  p.price,
  p.stock,
  p.image,
  p.category_id,
  UNIX_TIMESTAMP(p.created_at) AS created_at,
  c.slug AS category
    FROM products AS p
    JOIN categories AS c
    ON p.category_id = c.id
    WHERE p.is_active = TRUE
    AND c.is_active = TRUE
    ORDER BY p.created_at DESC
  `);

  return products;
};

// دریافت یک محصول با شناسه
const getProductById = async (id) => {
  const [products] = await db.query(
    `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.stock,
        p.image,
        p.category_id,
        c.slug AS category
      FROM products AS p
      JOIN categories AS c
        ON p.category_id = c.id
      WHERE p.id = ?
      AND p.is_active = TRUE
      AND c.is_active = TRUE
    `,
    [id],
  );

  return products[0] || null;
};

// ثبت محصول جدید
const createProduct = async (product) => {
  const { category_id, name, slug, description, price, stock, image } = product;

  const [result] = await db.query(
    `
      INSERT INTO products (
        category_id,
        name,
        slug,
        description,
        price,
        stock,
        image
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [category_id, name, slug, description, price, stock, image],
  );

  return result.insertId;
};

// ویرایش اطلاعات محصول
const updateProduct = async (id, product) => {
  const { category_id, name, slug, description, price, stock, image } = product;

  const [result] = await db.query(
    `
      UPDATE products
      SET
        category_id = ?,
        name = ?,
        slug = ?,
        description = ?,
        price = ?,
        stock = ?,
        image = ?
      WHERE id = ? AND is_active = TRUE
    `,
    [category_id, name, slug, description, price, stock, image, id],
  );

  // اگر هیچ سطری تغییر نکرد، بررسی می‌کنیم محصول وجود دارد یا نه
  if (result.affectedRows === 0) {
    const [products] = await db.query(
      `
      SELECT id
      FROM products
      WHERE id = ? AND is_active = TRUE
    `,
      [id],
    );

    return products.length > 0 ? 1 : 0;
  }

  return result.affectedRows;
};

// حذف محصول (غیرفعال‌سازی)
const deleteProduct = async (id) => {
  const [result] = await db.query(
    `
      UPDATE products
      SET is_active = FALSE
      WHERE id = ? AND is_active = TRUE
    `,
    [id],
  );

  return result.affectedRows;
};

module.exports = {
  getActiveProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
