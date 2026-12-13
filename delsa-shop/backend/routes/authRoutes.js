
const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// ثبت‌نام کاربر
router.post('/register', authController.register);
//ورود کاربر
router.post('/login', authController.login);
// خروج کاربر
router.post('/logout', authController.logout);

module.exports = router;
