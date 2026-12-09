
const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// ثبت‌نام کاربر
router.post('/register', authController.register);

module.exports = router;
