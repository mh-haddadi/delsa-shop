const express = require('express');
const router = express.Router();

const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

// دریافت آدرس‌های مشتری واردشده
router.get(
  '/addresses',
  authMiddleware,
  customerController.getUserAddresses
);

// افزودن آدرس جدید برای مشتری واردشده
router.post(
  '/addresses',
  authMiddleware,
  customerController.createUserAddress
);

// ویرایش آدرس مشتری
router.put(
  '/addresses/:id',
  authMiddleware,
  customerController.updateUserAddress
);

// حذف آدرس مشتری
router.delete(
  '/addresses/:id',
  authMiddleware,
  customerController.deleteUserAddress
);

module.exports = router;