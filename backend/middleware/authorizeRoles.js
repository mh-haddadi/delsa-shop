const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // بررسی نقش کاربر
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'شما اجازه دسترسی به این بخش را ندارید.'
      });
    }

    next();
  };
};

module.exports = authorizeRoles;