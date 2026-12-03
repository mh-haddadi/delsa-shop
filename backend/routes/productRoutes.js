const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');

// دریافت همه محصولات
router.get('/', productController.getProducts);

// دریافت یک محصول با شناسه
router.get('/:id', productController.getProductById);

// ثبت محصول جدید
router.post('/', productController.createProduct);

// ویرایش محصول
router.put('/:id', productController.updateProduct);

// حذف محصول
router.delete('/:id', productController.deleteProduct);

module.exports = router;
