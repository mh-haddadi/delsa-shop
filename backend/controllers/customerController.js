const customerModel = require('../models/customerModel');

// دریافت آدرس‌های مشتری
const getUserAddresses = async (req, res) => {
  try {
    // دریافت شناسه کاربر از اطلاعات احراز هویت
    const userId = req.user.id;

    // دریافت آدرس‌های کاربر از مدل
    const addresses = await customerModel.getUserAddresses(userId);

    return res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses
    });

  } catch (error) {
    console.error('Get user addresses error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطا در دریافت آدرس‌های کاربر.'
    });
  }
};


// افزودن آدرس جدید برای مشتری
const createUserAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      province,
      city,
      addressLine,
      postalCode,
      isDefault
    } = req.body;

    // بررسی تکمیل بودن فیلدهای ضروری
    if (
      typeof title !== 'string' || !title.trim() ||
      typeof province !== 'string' || !province.trim() ||
      typeof city !== 'string' || !city.trim() ||
      typeof addressLine !== 'string' || !addressLine.trim() ||
      typeof postalCode !== 'string' || !postalCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'لطفاً تمام اطلاعات آدرس را به‌درستی وارد کنید.'
      });
    }

    if (isDefault !== undefined && typeof isDefault !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'مقدار آدرس پیش‌فرض معتبر نیست.'
    });
    }

    // افزودن آدرس به دیتابیس
    const addressId = await customerModel.createUserAddress(
      userId,
      title,
      province,
      city,
      addressLine,
      postalCode,
      isDefault === true
    );

    return res.status(201).json({
      success: true,
      message: 'آدرس با موفقیت ثبت شد.',
      addressId
    });

  } catch (error) {
    console.error('Create user address error:', error);

    if (error.code === 'ADDRESS_LIMIT_REACHED') {
      return res.status(400).json({
        success: false,
        message: 'حداکثر می‌توانید ۳ آدرس ثبت کنید.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'خطا در ثبت آدرس.'
    });
  }
};

// ویرایش آدرس مشتری
const updateUserAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    // دریافت و اعتبارسنجی شناسه آدرس
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'شناسه آدرس معتبر نیست.'
      });
    }

    // دریافت اطلاعات جدید آدرس
    const {
      title,
      province,
      city,
      addressLine,
      postalCode,
      isDefault
    } = req.body;

    // اعتبارسنجی اطلاعات ورودی
    if (
      typeof title !== 'string' || !title.trim() ||
      typeof province !== 'string' || !province.trim() ||
      typeof city !== 'string' || !city.trim() ||
      typeof addressLine !== 'string' || !addressLine.trim() ||
      typeof postalCode !== 'string' || !postalCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'لطفاً تمام اطلاعات آدرس را به‌درستی وارد کنید.'
      });
    }

    if (typeof isDefault !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'مقدار آدرس پیش‌فرض معتبر نیست.'
      });
    }

    // ارسال اطلاعات به Model
    const updated = await customerModel.updateUserAddress(
      userId,
      addressId,
      title.trim(),
      province.trim(),
      city.trim(),
      addressLine.trim(),
      postalCode.trim(),
      isDefault
    );

    // بررسی وجود آدرس متعلق به کاربر
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'آدرس موردنظر پیدا نشد.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'آدرس با موفقیت ویرایش شد.'
    });

  } catch (error) {
    console.error('Update user address error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطا در ویرایش آدرس.'
    });
  }
};

// حذف آدرس مشتری
const deleteUserAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    // دریافت و اعتبارسنجی شناسه آدرس
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'شناسه آدرس معتبر نیست.'
      });
    }

    // حذف آدرس از طریق Model
    const deleted = await customerModel.deleteUserAddress(
      userId,
      addressId
    );

    // بررسی وجود آدرس متعلق به کاربر
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'آدرس موردنظر پیدا نشد.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'آدرس با موفقیت حذف شد.'
    });

  } catch (error) {
    console.error('Delete user address error:', error);

    return res.status(500).json({
      success: false,
      message: 'خطا در حذف آدرس.'
    });
  }
};

module.exports = {
  getUserAddresses,
  createUserAddress,
  updateUserAddress,
  deleteUserAddress
};