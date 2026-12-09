const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // دریافت توکن از کوکی
    const token = req.cookies.token;

    // بررسی وجود توکن
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'لطفاً ابتدا وارد حساب کاربری خود شوید.'
      });
    }

    // اعتبارسنجی توکن
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ذخیره اطلاعات کاربر در درخواست
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    // ادامه مسیر درخواست
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'نشست شما نامعتبر یا منقضی شده است. لطفاً دوباره وارد شوید.'
    });
  }
};

module.exports = authMiddleware;