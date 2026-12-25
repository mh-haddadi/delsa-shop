const db = require("../config/db");

// دریافت آدرس‌های یک کاربر
const getUserAddresses = async (userId) => {
  const [addresses] = await db.query(
    `SELECT
      id,
      title,
      province,
      city,
      address_line,
      postal_code,
      is_default
    FROM user_addresses
    WHERE user_id = ?
    ORDER BY is_default DESC, created_at DESC`,
    [userId],
  );

  return addresses;
};

// شمارش آدرس‌های ثبت‌شده برای یک کاربر
const getUserAddressCount = async (userId) => {
  const [result] = await db.query(
    `SELECT COUNT(*) AS total
    FROM user_addresses
    WHERE user_id = ?`,
    [userId],
  );

  return result[0].total;
};

// افزودن آدرس جدید با مدیریت تراکنش
const createUserAddress = async (
  userId,
  title,
  province,
  city,
  addressLine,
  postalCode,
  isDefault,
) => {
  const connection = await db.getConnection();

  let transactionStarted = false;

  try {
    // شروع تراکنش
    await connection.beginTransaction();
    transactionStarted = true;

    // قفل کردن ردیف کاربر برای جلوگیری از درخواست‌های هم‌زمان
    await connection.query(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [
      userId,
    ]);

    // دریافت آدرس‌های فعلی کاربر
    const [addresses] = await connection.query(
      `SELECT id FROM user_addresses WHERE user_id = ? FOR UPDATE`,
      [userId],
    );

    // بررسی محدودیت تعداد آدرس‌ها
    if (addresses.length >= 3) {
      const error = new Error("ADDRESS_LIMIT_REACHED");
      error.code = "ADDRESS_LIMIT_REACHED";
      throw error;
    }

    // اگر اولین آدرس باشد، خودکار پیش‌فرض می‌شود
    const shouldBeDefault = addresses.length === 0 || isDefault === true;

    // اگر آدرس جدید پیش‌فرض باشد، پیش‌فرض قبلی حذف می‌شود
    if (shouldBeDefault) {
      await connection.query(
        `UPDATE user_addresses
        SET is_default = FALSE
        WHERE user_id = ?`,
        [userId],
      );
    }

    // ثبت آدرس جدید
    const [result] = await connection.query(
      `INSERT INTO user_addresses
      (
        user_id,
        title,
        province,
        city,
        address_line,
        postal_code,
        is_default
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, province, city, addressLine, postalCode, shouldBeDefault],
    );

    // تأیید تراکنش
    await connection.commit();

    return result.insertId;
  } catch (error) {
    // در صورت بروز خطا، تغییرات لغو می‌شوند
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    // آزادسازی اتصال دیتابیس
    connection.release();
  }
};

// ویرایش آدرس مشتری با مدیریت تراکنش
const updateUserAddress = async (
  userId,
  addressId,
  title,
  province,
  city,
  addressLine,
  postalCode,
  isDefault,
) => {
  const connection = await db.getConnection();

  let transactionStarted = false;

  try {
    // شروع تراکنش
    await connection.beginTransaction();
    transactionStarted = true;

    // قفل کردن ردیف کاربر برای جلوگیری از درخواست‌های هم‌زمان
    await connection.query(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [
      userId,
    ]);

    // بررسی مالکیت آدرس و دریافت وضعیت پیش‌فرض فعلی
    const [addresses] = await connection.query(
      `SELECT id, is_default
      FROM user_addresses
      WHERE id = ? AND user_id = ?
      FOR UPDATE`,
      [addressId, userId],
    );

    // اگر آدرس متعلق به این کاربر نباشد
    if (addresses.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return false;
    }

    const currentAddress = addresses[0];

    // اگر آدرس قرار است پیش‌فرض باشد، پیش‌فرض قبلی حذف شود
    if (isDefault === true) {
      await connection.query(
        `UPDATE user_addresses
        SET is_default = FALSE
        WHERE user_id = ?`,
        [userId],
      );
    }

    // به‌روزرسانی اطلاعات آدرس
    await connection.query(
      `UPDATE user_addresses
      SET
        title = ?,
        province = ?,
        city = ?,
        address_line = ?,
        postal_code = ?,
        is_default = ?
      WHERE id = ? AND user_id = ?`,
      [
        title,
        province,
        city,
        addressLine,
        postalCode,
        isDefault,
        addressId,
        userId,
      ],
    );

    // اگر آدرس پیش‌فرض قبلی غیرفعال شده باشد
    if (Boolean(currentAddress.is_default) && isDefault === false) {
      // پیدا کردن یک آدرس دیگر برای پیش‌فرض شدن
      const [otherAddresses] = await connection.query(
        `SELECT id
        FROM user_addresses
        WHERE user_id = ? AND id != ?
        ORDER BY created_at DESC, id DESC
        LIMIT 1
        FOR UPDATE`,
        [userId, addressId],
      );

      if (otherAddresses.length > 0) {
        // انتخاب آدرس دیگر به‌عنوان پیش‌فرض
        await connection.query(
          `UPDATE user_addresses
          SET is_default = TRUE
          WHERE id = ? AND user_id = ?`,
          [otherAddresses[0].id, userId],
        );
      } else {
        // اگر تنها آدرس کاربر باشد، خودش پیش‌فرض باقی بماند
        await connection.query(
          `UPDATE user_addresses
          SET is_default = TRUE
          WHERE id = ? AND user_id = ?`,
          [addressId, userId],
        );
      }
    }

    // تأیید تراکنش
    await connection.commit();

    return true;
  } catch (error) {
    // لغو تغییرات در صورت بروز خطا
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    // آزادسازی اتصال دیتابیس
    connection.release();
  }
};

// حذف آدرس مشتری با مدیریت تراکنش
const deleteUserAddress = async (userId, addressId) => {
  const connection = await db.getConnection();

  let transactionStarted = false;

  try {
    // شروع تراکنش
    await connection.beginTransaction();
    transactionStarted = true;

    // قفل کردن ردیف کاربر برای جلوگیری از درخواست‌های هم‌زمان
    await connection.query(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [
      userId,
    ]);

    // بررسی مالکیت آدرس و دریافت وضعیت پیش‌فرض آن
    const [addresses] = await connection.query(
      `SELECT id, is_default
      FROM user_addresses
      WHERE id = ? AND user_id = ?
      FOR UPDATE`,
      [addressId, userId],
    );

    // اگر آدرس متعلق به این کاربر نباشد
    if (addresses.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return false;
    }

    const currentAddress = addresses[0];

    let newDefaultAddressId = null;

    // اگر آدرس حذف‌شونده پیش‌فرض باشد،
    // یک آدرس دیگر برای جایگزینی پیدا می‌کنیم
    if (Boolean(currentAddress.is_default)) {
      const [otherAddresses] = await connection.query(
        `SELECT id
        FROM user_addresses
        WHERE user_id = ? AND id != ?
        ORDER BY created_at DESC, id DESC
        LIMIT 1
        FOR UPDATE`,
        [userId, addressId],
      );

      if (otherAddresses.length > 0) {
        newDefaultAddressId = otherAddresses[0].id;
      }
    }

    // حذف آدرس
    await connection.query(
      `DELETE FROM user_addresses
      WHERE id = ? AND user_id = ?`,
      [addressId, userId],
    );

    // اگر آدرس جایگزین وجود داشته باشد
    if (newDefaultAddressId !== null) {
      // ابتدا تمام آدرس‌های باقی‌مانده غیرفعال می‌شوند
      await connection.query(
        `UPDATE user_addresses
      SET is_default = FALSE
      WHERE user_id = ?`,
        [userId],
      );

      // سپس آدرس انتخاب‌شده پیش‌فرض می‌شود
      await connection.query(
        `UPDATE user_addresses
      SET is_default = TRUE
      WHERE id = ? AND user_id = ?`,
        [newDefaultAddressId, userId],
      );
    }

    // تأیید تراکنش
    await connection.commit();

    return true;
  } catch (error) {
    // لغو تغییرات در صورت بروز خطا
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    // آزادسازی اتصال دیتابیس
    connection.release();
  }
};

module.exports = {
  getUserAddresses,
  getUserAddressCount,
  createUserAddress,
  updateUserAddress,
  deleteUserAddress,
};
