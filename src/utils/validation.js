// Implements FR-01, FR-02, FR-03, FR-04 (Form and Input Validation)

/**
 * Validates an email address
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validates an Indian 10-digit mobile number
 */
export const isValidPhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-+]/g, '');
  // Matches 10 digits, or 91 followed by 10 digits
  return /^(91)?[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validates non-empty string
 */
export const isRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

/**
 * Validates positive number
 */
export const isPositiveNumber = (value) => {
  const num = Number(value);
  return !isNaN(num) && num > 0;
};
