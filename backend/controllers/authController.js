const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authModel = require("../models/authModel");

// ثبت‌نام کاربر
const register = async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    // بررسی خالی نبودن فیلدها
    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "لطفاً تمام فیلدها را تکمیل کنید.",
      });
    }

    // اعتبارسنجی اطلاعات
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 3 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "نام باید بین ۳ تا ۱۰۰ کاراکتر باشد.",
      });
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "شماره موبایل معتبر نیست.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "رمز عبور باید حداقل ۸ کاراکتر باشد.",
      });
    }

    // بررسی تکراری نبودن شماره موبایل
    const existingUser = await authModel.getUserByPhone(cleanPhone);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "این شماره موبایل قبلاً ثبت شده است.",
      });
    }

    // هش کردن رمز عبور
    const passwordHash = await bcrypt.hash(password, 10);

    // ذخیره کاربر در دیتابیس
    const userId = await authModel.createUser({
      name: cleanName,
      phone: cleanPhone,
      passwordHash,
    });

    return res.status(201).json({
      success: true,
      message: "ثبت‌نام با موفقیت انجام شد.",
      userId,
    });
  } catch (error) {
    // مدیریت تکراری شدن شماره در درخواست‌های هم‌زمان
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "این شماره موبایل قبلاً ثبت شده است.",
      });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "خطایی در ثبت‌نام رخ داد.",
    });
  }
};

// ورود کاربر
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    // بررسی اطلاعات ورودی
    if (
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !phone.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "لطفاً اطلاعات معتبر را وارد کنید.",
      });
    }

    const cleanPhone = phone.trim();

    // پیدا کردن کاربر
    const user = await authModel.getUserByPhone(cleanPhone);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "شماره موبایل یا رمز عبور اشتباه است.",
      });
    }

    // مقایسه رمز واردشده با رمز هش‌شده
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "شماره موبایل یا رمز عبور اشتباه است.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // ساخت توکن JWT
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    // ذخیره توکن در کوکی امن
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "ورود با موفقیت انجام شد.",
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "خطایی در ورود رخ داد.",
    });
  }
};

// خروج کاربر
const logout = (req, res) => {
  // پاک کردن کوکی توکن
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  return res.status(200).json({
    success: true,
    message: 'با موفقیت از حساب کاربری خارج شدید.',
  });
};

// بررسی وضعیت ورود کاربر
const me = async (req, res) => {
  try {
    const user = await authModel.getUserById(req.user.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'کاربر پیدا نشد.'
      });
    }

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Get user error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطا در دریافت اطلاعات کاربر.'
    });
  }
};

// ویرایش اطلاعات پروفایل کاربر
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // بررسی معتبر بودن نوع ورودی
    if (typeof name !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'لطفاً نام معتبری وارد کنید.'
      });
    }

    // حذف فاصله‌های اضافی ابتدا و انتهای نام
    const cleanName = name.trim();

    // اعتبارسنجی طول نام
    if (cleanName.length < 3 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'نام باید بین ۳ تا ۱۰۰ کاراکتر باشد.'
      });
    }

    // به‌روزرسانی نام کاربر واردشده
    const updatedUser = await authModel.updateUserName(
      req.user.id,
      cleanName
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'کاربر پیدا نشد.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'نام شما با موفقیت به‌روزرسانی شد.',
      user: updatedUser
    });

  } catch (error) {
    console.error('Update profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطایی در ویرایش اطلاعات پروفایل رخ داد.'
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  me,
  updateProfile
};
