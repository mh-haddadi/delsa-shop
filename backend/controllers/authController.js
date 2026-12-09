
const bcrypt = require('bcryptjs');
const authModel = require('../models/authModel');

// ثبت‌نام کاربر
const register = async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    // بررسی خالی نبودن فیلدها
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'لطفاً تمام فیلدها را تکمیل کنید.'
      });
    }

    // اعتبارسنجی اطلاعات
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 3 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'نام باید بین ۳ تا ۱۰۰ کاراکتر باشد.'
      });
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'شماره موبایل معتبر نیست.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.'
      });
    }

    // بررسی تکراری نبودن شماره موبایل
    const existingUser = await authModel.getUserByPhone(cleanPhone);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'این شماره موبایل قبلاً ثبت شده است.'
      });
    }

    // هش کردن رمز عبور
    const passwordHash = await bcrypt.hash(password, 10);

    // ذخیره کاربر در دیتابیس
    const userId = await authModel.createUser({
      name: cleanName,
      phone: cleanPhone,
      passwordHash
    });

    return res.status(201).json({
      success: true,
      message: 'ثبت‌نام با موفقیت انجام شد.',
      userId
    });

  } catch (error) {
    // مدیریت تکراری شدن شماره در درخواست‌های هم‌زمان
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'این شماره موبایل قبلاً ثبت شده است.'
      });
    }

    console.error('Register error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطایی در ثبت‌نام رخ داد.'
    });
  }
};

module.exports = {
  register
};
