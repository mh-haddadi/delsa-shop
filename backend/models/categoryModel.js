const db = require('../config/db');

// دریافت دسته‌بندی‌های فعال
const getActiveCategories = async () => {
  const [categories] = await db.query(`
    SELECT
      id,
      name,
      slug,
      description,
      image
    FROM categories
    WHERE is_active = TRUE
    ORDER BY id ASC
  `);

  return categories;
};

module.exports = {
  getActiveCategories
};