const categoryModel = require('../models/categoryModel');

// دریافت دسته‌بندی‌های فعال
const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel.getActiveCategories();

    res.json({
      success: true,
      count: categories.length,
      data: categories
    });

  } catch (error) {
    console.error('Categories API error:', error);

    res.status(500).json({
      success: false,
      message: 'خطا در دریافت دسته‌بندی‌ها'
    });
  }
};

module.exports = {
  getCategories
};