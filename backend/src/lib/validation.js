// Email validation using regex
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Username validation
export const isValidUsername = (username) => {
  if (!username || typeof username !== "string") return false;
  return username.length >= 3 && username.length <= 30;
};

// Password validation
export const isValidPassword = (password) => {
  if (!password || typeof password !== "string") return false;
  return password.length >= 6;
};

// Book title validation
export const isValidTitle = (title) => {
  if (!title || typeof title !== "string") return false;
  return title.trim().length > 0 && title.length <= 200;
};

// Caption validation
export const isValidCaption = (caption) => {
  if (!caption || typeof caption !== "string") return false;
  return caption.trim().length > 0 && caption.length <= 1000;
};

// Rating validation
export const isValidRating = (rating) => {
  const num = Number(rating);
  return !isNaN(num) && num >= 1 && num <= 5 && Number.isInteger(num);
};

// Sanitize string input (basic XSS prevention)
export const sanitizeString = (str) => {
  if (typeof str !== "string") return "";
  return str.trim().replace(/[<>]/g, "");
};
