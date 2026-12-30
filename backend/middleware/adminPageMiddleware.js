const jwt = require('jsonwebtoken');

const adminPageMiddleware = (req, res, next) => {
  // دریافت توکن از کوکی
  const token = req.cookies.token;

  // اگر کاربر وارد نشده باشد
  if (!token) {
    return res.redirect('/login.html');
  }

  try {
    // بررسی اعتبار توکن
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // اگر کاربر مدیر نباشد
    if (decoded.role !== 'admin') {
      return res.redirect('/account.html');
    }

    // کاربر مدیر است؛ اجازه ادامه درخواست
    next();

  } catch (error) {
    // توکن نامعتبر یا منقضی شده است
    return res.redirect('/login.html');
  }
};

module.exports = adminPageMiddleware;