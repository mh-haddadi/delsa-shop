const productModel = require("../models/productModel");

// اعتبارسنجی اطلاعات محصول (مشترک برای ثبت و ویرایش)
const validateProduct = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "اطلاعات ارسالی معتبر نیست" };
  }

  const { category_id, name, slug, description, price, stock, image } = body;

  // بررسی دسته‌بندی
  if (!Number.isInteger(category_id) || category_id <= 0) {
    return { error: "دسته‌بندی محصول معتبر نیست" };
  }

  // بررسی نام
  if (typeof name !== "string" || !name.trim() || name.trim().length > 150) {
    return { error: "نام محصول معتبر نیست" };
  }

  // بررسی شناسه متنی محصول
  if (typeof slug !== "string" || !slug.trim() || slug.trim().length > 150) {
    return { error: "شناسه متنی محصول معتبر نیست" };
  }

  // بررسی قیمت و موجودی
  if (!Number.isInteger(price) || price <= 0) {
    return { error: "قیمت محصول معتبر نیست" };
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "موجودی محصول معتبر نیست" };
  }

  // بررسی توضیحات
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return { error: "توضیحات محصول معتبر نیست" };
  }

  // بررسی تصویر
  if (
    image !== undefined &&
    image !== null &&
    (typeof image !== "string" || image.length > 255)
  ) {
    return { error: "آدرس تصویر محصول معتبر نیست" };
  }

  // آماده‌سازی اطلاعات پاک‌سازی‌شده
  return {
    data: {
      category_id,
      name: name.trim(),
      slug: slug.trim(),
      description: description?.trim() || null,
      price,
      stock,
      image: image?.trim() || null,
    },
  };
};

// دریافت محصولات
const getProducts = async (req, res) => {
  try {
    const products = await productModel.getActiveProducts();

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Products API error:", error);

    res.status(500).json({
      success: false,
      message: "خطا در دریافت محصولات",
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
        message: "شناسه محصول معتبر نیست",
      });
    }

    const product = await productModel.getProductById(id);

    // اگر محصول پیدا نشد
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "محصول موردنظر پیدا نشد",
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    res.status(500).json({
      success: false,
      message: "خطا در دریافت محصول",
    });
  }
};

const createProduct = async (req, res) => {
  try {
    // اعتبارسنجی اطلاعات ورودی
    const validation = validateProduct(req.body);

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    // ثبت محصول با اطلاعات اعتبارسنجی‌شده
    const productId = await productModel.createProduct(validation.data);

    res.status(201).json({
      success: true,
      message: "محصول با موفقیت ثبت شد",
      data: {
        id: productId,
      },
    });
  } catch (error) {
    console.error("Create product error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "این شناسه متنی محصول قبلاً ثبت شده است",
      });
    }

    res.status(500).json({
      success: false,
      message: "خطا در ثبت محصول",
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

    // اعتبارسنجی اطلاعات ورودی
    const validation = validateProduct(req.body);

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error
      });
    }

    // ویرایش محصول با اطلاعات اعتبارسنجی‌شده
    const affectedRows = await productModel.updateProduct(
      id,
      validation.data
    );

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
        message: 'این شناسه متنی محصول قبلاً ثبت شده است'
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
        message: "شناسه محصول معتبر نیست",
      });
    }

    const affectedRows = await productModel.deleteProduct(id);

    // اگر محصولی برای حذف پیدا نشد
    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "محصول موردنظر پیدا نشد",
      });
    }

    res.json({
      success: true,
      message: "محصول با موفقیت حذف شد",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    res.status(500).json({
      success: false,
      message: "خطا در حذف محصول",
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
