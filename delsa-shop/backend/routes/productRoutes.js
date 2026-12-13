const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/authorizeRoles');


// دریافت همه محصولات
router.get('/', productController.getProducts);

// دریافت یک محصول با شناسه
router.get('/:id', productController.getProductById);

// ثبت محصول جدید - فقط مدیر
router.post(
  '/',
  authMiddleware,
  authorizeRoles('admin'),
  productController.createProduct
);

// ویرایش محصول - فقط مدیر
router.put(
  '/:id',
  authMiddleware,
  authorizeRoles('admin'),
  productController.updateProduct
);

// حذف محصول - فقط مدیر
router.delete(
  '/:id',
  authMiddleware,
  authorizeRoles('admin'),
  productController.deleteProduct
);

module.exports = router;
