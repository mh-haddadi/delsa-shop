const express = require("express");
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ثبت‌نام کاربر
router.post("/register", authController.register);
//ورود کاربر
router.post("/login", authController.login);
// خروج کاربر
router.post("/logout", authController.logout);
// دریافت اطلاعات کاربر واردشده
router.get("/me", authMiddleware, authController.me);
// ویرایش نام کاربر
router.patch("/profile", authMiddleware, authController.updateProfile);

module.exports = router;
