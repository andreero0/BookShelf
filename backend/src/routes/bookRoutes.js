import express from "express";
import cloudinary from "../lib/cloudinary.js";
import Book from "../models/Book.js";
import protectRoute from "../middleware/auth.middleware.js";
import {
  isValidTitle,
  isValidCaption,
  isValidRating,
  isValidAuthor,
  isValidGenre,
  isValidISBN,
  isValidReadingStatus,
  sanitizeString,
} from "../lib/validation.js";
import { logger } from "../lib/logger.js";

const router = express.Router();

router.post("/", protectRoute, async (req, res) => {
  try {
    let { title, author, genre, isbn, caption, rating, image, readingStatus } = req.body;

    // Validate required fields
    if (!image || !title || !caption || !rating) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Sanitize string inputs
    title = sanitizeString(title);
    caption = sanitizeString(caption);
    author = author ? sanitizeString(author) : "";
    genre = genre ? sanitizeString(genre) : "";
    isbn = isbn ? sanitizeString(isbn) : "";

    // Validate title
    if (!isValidTitle(title)) {
      return res.status(400).json({ message: "Title must be between 1 and 200 characters" });
    }

    // Validate optional author
    if (author && !isValidAuthor(author)) {
      return res.status(400).json({ message: "Author must be less than 100 characters" });
    }

    // Validate optional genre
    if (genre && !isValidGenre(genre)) {
      return res.status(400).json({ message: "Genre must be less than 50 characters" });
    }

    // Validate optional ISBN
    if (isbn && !isValidISBN(isbn)) {
      return res.status(400).json({ message: "Invalid ISBN format" });
    }

    // Validate caption
    if (!isValidCaption(caption)) {
      return res.status(400).json({ message: "Caption must be between 1 and 1000 characters" });
    }

    // Validate and convert rating
    if (!isValidRating(rating)) {
      return res.status(400).json({ message: "Rating must be an integer between 1 and 5" });
    }
    const ratingNum = parseInt(rating, 10);

    // Validate reading status
    if (readingStatus && !isValidReadingStatus(readingStatus)) {
      return res.status(400).json({ message: "Invalid reading status" });
    }

    // Validate image is base64
    if (!image.startsWith("data:image/")) {
      return res.status(400).json({ message: "Invalid image format" });
    }

    // upload the image to cloudinary
    const uploadResponse = await cloudinary.uploader.upload(image);
    const imageUrl = uploadResponse.secure_url;

    // save to the database
    const newBook = new Book({
      title,
      author,
      genre,
      isbn,
      caption,
      rating: ratingNum,
      image: imageUrl,
      readingStatus: readingStatus || "none",
      user: req.user._id,
    });

    await newBook.save();

    res.status(201).json(newBook);
  } catch (error) {
    logger.error("Error creating book:", error);
    res.status(500).json({ message: error.message });
  }
});

// pagination => infinite loading with search and filters
router.get("/", protectRoute, async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search || "";
    const genre = req.query.genre || "";
    const minRating = parseInt(req.query.minRating, 10) || 0;
    const sortBy = req.query.sortBy || "createdAt"; // createdAt, rating, likesCount
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ message: "Invalid pagination parameters" });
    }

    const skip = (page - 1) * limit;

    // Build query object
    const query = {};

    // Search by title or author (text search)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by genre
    if (genre) {
      query.genre = { $regex: genre, $options: "i" };
    }

    // Filter by minimum rating
    if (minRating > 0) {
      query.rating = { $gte: minRating };
    }

    // Build sort object
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;
    // Always sort by createdAt as secondary
    if (sortBy !== "createdAt") {
      sortOptions.createdAt = -1;
    }

    const books = await Book.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate("user", "username profileImage");

    const totalBooks = await Book.countDocuments(query);

    res.send({
      books,
      currentPage: page,
      totalBooks,
      totalPages: Math.ceil(totalBooks / limit),
      filters: { search, genre, minRating, sortBy, sortOrder },
    });
  } catch (error) {
    logger.error("Error in get all books route:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// get recommended books by the logged in user
router.get("/user", protectRoute, async (req, res) => {
  try {
    const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    logger.error("Get user books error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", protectRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    // check if user is the creator of the book
    if (book.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Unauthorized" });

    // https://res.cloudinary.com/de1rm4uto/image/upload/v1741568358/qyup61vejflxxw8igvi0.png
    // delete image from cloduinary as well
    if (book.image && book.image.includes("cloudinary")) {
      try {
        const publicId = book.image.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      } catch (deleteError) {
        logger.warn("Error deleting image from cloudinary:", deleteError);
      }
    }

    await book.deleteOne();

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    logger.error("Error deleting book:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Like a book
router.post("/:id/like", protectRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    // Check if user already liked this book
    const alreadyLiked = book.likes.includes(req.user._id);

    if (alreadyLiked) {
      return res.status(400).json({ message: "You already liked this book" });
    }

    // Add user to likes array
    book.likes.push(req.user._id);
    book.likesCount = book.likes.length;
    await book.save();

    res.json({ message: "Book liked successfully", likesCount: book.likesCount });
  } catch (error) {
    logger.error("Error liking book:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Unlike a book
router.delete("/:id/like", protectRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    // Check if user has liked this book
    const likeIndex = book.likes.indexOf(req.user._id);

    if (likeIndex === -1) {
      return res.status(400).json({ message: "You haven't liked this book" });
    }

    // Remove user from likes array
    book.likes.splice(likeIndex, 1);
    book.likesCount = book.likes.length;
    await book.save();

    res.json({ message: "Book unliked successfully", likesCount: book.likesCount });
  } catch (error) {
    logger.error("Error unliking book:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get user's liked books
router.get("/liked", protectRoute, async (req, res) => {
  try {
    const books = await Book.find({ likes: req.user._id })
      .sort({ createdAt: -1 })
      .populate("user", "username profileImage");
    res.json(books);
  } catch (error) {
    logger.error("Get liked books error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update reading status
router.patch("/:id/status", protectRoute, async (req, res) => {
  try {
    const { readingStatus } = req.body;

    if (!isValidReadingStatus(readingStatus)) {
      return res.status(400).json({ message: "Invalid reading status" });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    book.readingStatus = readingStatus;
    await book.save();

    res.json({ message: "Reading status updated successfully", book });
  } catch (error) {
    logger.error("Error updating reading status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get books by reading status
router.get("/reading-list/:status", protectRoute, async (req, res) => {
  try {
    const { status } = req.params;

    if (!isValidReadingStatus(status)) {
      return res.status(400).json({ message: "Invalid reading status" });
    }

    const books = await Book.find({
      user: req.user._id,
      readingStatus: status,
    })
      .sort({ createdAt: -1 })
      .populate("user", "username profileImage");

    res.json(books);
  } catch (error) {
    logger.error("Get reading list error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all reading lists with counts
router.get("/reading-lists/summary", protectRoute, async (req, res) => {
  try {
    const wantToRead = await Book.countDocuments({
      user: req.user._id,
      readingStatus: "want_to_read",
    });

    const currentlyReading = await Book.countDocuments({
      user: req.user._id,
      readingStatus: "currently_reading",
    });

    const finished = await Book.countDocuments({
      user: req.user._id,
      readingStatus: "finished",
    });

    res.json({
      wantToRead,
      currentlyReading,
      finished,
      total: wantToRead + currentlyReading + finished,
    });
  } catch (error) {
    logger.error("Get reading lists summary error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
