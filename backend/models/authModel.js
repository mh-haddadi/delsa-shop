
const db = require('../config/db');

// پیدا کردن کاربر با شماره موبایل
const getUserByPhone = async (phone) => {
  const [users] = await db.query(
    'SELECT * FROM users WHERE phone = ?',
    [phone]
  );

  return users[0] || null;
};

// ثبت کاربر جدید
const createUser = async (user) => {
  const { name, phone, passwordHash } = user;

  const [result] = await db.query(
    `
      INSERT INTO users (name, phone, password_hash)
      VALUES (?, ?, ?)
    `,
    [name, phone, passwordHash]
  );

  return result.insertId;
};

// پیدا کردن کاربر با شناسه
const getUserById = async (id) => {
  const [users] = await db.query(
    'SELECT id, name, phone, role FROM users WHERE id = ?',
    [id]
  );

  return users[0] || null;
};

// ویرایش نام کاربر
const updateUserName = async (id, name) => {
  await db.query(
    'UPDATE users SET name = ? WHERE id = ?',
    [name, id]
  );

  return getUserById(id);
};

module.exports = {
  getUserByPhone,
  createUser,
  getUserById,
  updateUserName
};
