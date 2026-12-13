
const productModel = require('../models/productModel');

// دریافت محصولات
const getProducts = async (req, res) => {
  try {
    const products = await productModel.getActiveProducts();

    res.json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error('Products API error:', error);

    res.status(500).json({
      success: false,
      message: 'خطا در دریافت محصولات'
    });
  }
};

// دریافت یک محصول با شناسه
const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // بررسی معتبر بودن شناسه
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'شناسه محصول معتبر نیست'
      });
    }

    const product = await productModel.getProductById(id);

    // اگر محصول پیدا نشد
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'محصول موردنظر پیدا نشد'
      });
    }

    res.json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('Get product error:', error);

    res.status(500).json({
      success: false,
      message: 'خطا در دریافت محصول'
    });
  }
};


const createProduct = async (req, res) => {
  try {
    const {
      category_id,
      name,
      slug,
      description,
      price,
      stock,
      image
    } = req.body;

    // اعتبارسنجی اطلاعات ورودی
    if (
      !category_id ||
      !name?.trim() ||
      !slug?.trim() ||
      !Number.isInteger(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'اطلاعات محصول معتبر نیست'
      });
    }

    const productId = await productModel.createProduct({
      category_id,
      name: name.trim(),
      slug: slug.trim(),
      description: description || null,
      price,
      stock,
      image: image || null
    });

    res.status(201).json({
      success: true,
      message: 'محصول با موفقیت ثبت شد',
      data: {
        id: productId
      }
    });

  } catch (error) {
    console.error('Create product error:', error);

    if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
    success: false,
    message: 'این شناسه محصول قبلاً ثبت شده است'
    });
}

    res.status(500).json({
      success: false,
      message: 'خطا در ثبت محصول'
    });
  }
};

// ویرایش محصول
const updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // بررسی معتبر بودن شناسه
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'شناسه محصول معتبر نیست'
      });
    }

    const {
      category_id,
      name,
      slug,
      description,
      price,
      stock,
      image
    } = req.body;

    // اعتبارسنجی اطلاعات ورودی
    if (
      !category_id ||
      !name?.trim() ||
      !slug?.trim() ||
      !Number.isInteger(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'اطلاعات محصول معتبر نیست'
      });
    }

    const affectedRows = await productModel.updateProduct(id, {
      category_id,
      name: name.trim(),
      slug: slug.trim(),
      description: description || null,
      price,
      stock,
      image: image || null
    });

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'محصول موردنظر پیدا نشد'
      });
    }

    res.json({
      success: true,
      message: 'محصول با موفقیت ویرایش شد'
    });

  } catch (error) {
    console.error('Update product error:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'این شناسه محصول قبلاً ثبت شده است'
      });
    }

    res.status(500).json({
      success: false,
      message: 'خطا در ویرایش محصول'
    });
  }
};

// حذف محصول (غیرفعال‌سازی)
const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // بررسی معتبر بودن شناسه
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'شناسه محصول معتبر نیست'
      });
    }

    const affectedRows = await productModel.deleteProduct(id);

    // اگر محصولی برای حذف پیدا نشد
    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'محصول موردنظر پیدا نشد'
      });
    }

    res.json({
      success: true,
      message: 'محصول با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Delete product error:', error);

    res.status(500).json({
      success: false,
      message: 'خطا در حذف محصول'
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
