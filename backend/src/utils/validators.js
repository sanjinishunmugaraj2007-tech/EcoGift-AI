const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidEmail = (email) =>
  typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidPhone = (phone) =>
  typeof phone === 'string' && /^[+]?[0-9\s\-()]{7,20}$/.test(phone.trim());

const isStrongPassword = (password) =>
  typeof password === 'string' && password.length >= 8;

const toPositiveInt = (val, fallback = 1) => {
  const num = Number.parseInt(val, 10);
  if (Number.isNaN(num) || num < 1) return fallback;
  return num;
};

const toNonNegativeNumber = (val) => {
  const num = Number(val);
  if (Number.isNaN(num) || num < 0) return null;
  return num;
};

module.exports = {
  isValidObjectId,
  isValidEmail,
  isValidPhone,
  isStrongPassword,
  toPositiveInt,
  toNonNegativeNumber,
};
