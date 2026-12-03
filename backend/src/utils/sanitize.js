/**
 * Recursively strips MongoDB operator keys ($-prefixed or dot-containing keys)
 * and trims unsafe control characters from user input.
 */
const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeObject(item));
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = sanitizeObject(val);
    }
    return cleaned;
  }

  if (typeof value === 'string') {
    return value.replace(/\0/g, '').trim();
  }

  return value;
};

const cleanString = (value, maxLength = 500) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').replace(/\0/g, '').trim().slice(0, maxLength);
};

module.exports = {
  sanitizeObject,
  cleanString,
};
