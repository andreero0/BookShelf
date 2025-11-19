import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      default: "",
    },
    genre: {
      type: String,
      default: "",
    },
    isbn: {
      type: String,
      default: "",
    },
    caption: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    readingStatus: {
      type: String,
      enum: ["want_to_read", "currently_reading", "finished", "none"],
      default: "none",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }],
    likesCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Create indexes for better query performance
bookSchema.index({ user: 1, createdAt: -1 }); // For user's books sorted by date
bookSchema.index({ createdAt: -1 }); // For getting all books sorted by date
bookSchema.index({ rating: -1 }); // For filtering by rating
bookSchema.index({ title: "text", author: "text" }); // For text search
bookSchema.index({ genre: 1 }); // For filtering by genre
bookSchema.index({ readingStatus: 1, user: 1 }); // For reading lists
bookSchema.index({ likesCount: -1 }); // For sorting by popularity

const Book = mongoose.model("Book", bookSchema);

export default Book;
