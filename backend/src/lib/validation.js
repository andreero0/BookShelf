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

// Author validation (optional)
export const isValidAuthor = (author) => {
  if (!author) return true; // Optional field
  if (typeof author !== "string") return false;
  return author.length <= 100;
};

// Genre validation (optional)
export const isValidGenre = (genre) => {
  if (!genre) return true; // Optional field
  if (typeof genre !== "string") return false;
  return genre.length <= 50;
};

// ISBN validation (optional) - basic validation
export const isValidISBN = (isbn) => {
  if (!isbn) return true; // Optional field
  if (typeof isbn !== "string") return false;
  // Remove hyphens and spaces
  const cleanISBN = isbn.replace(/[-\s]/g, "");
  // ISBN-10 or ISBN-13
  return /^(\d{10}|\d{13})$/.test(cleanISBN);
};

// Reading status validation
export const isValidReadingStatus = (status) => {
  if (!status) return true; // Optional field
  const validStatuses = ["want_to_read", "currently_reading", "finished", "none"];
  return validStatuses.includes(status);
};

// Sanitize string input (basic XSS prevention)
export const sanitizeString = (str) => {
  if (typeof str !== "string") return "";
  return str.trim().replace(/[<>]/g, "");
};
