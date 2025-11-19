import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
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
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Create indexes for better query performance
bookSchema.index({ user: 1, createdAt: -1 }); // For user's books sorted by date
bookSchema.index({ createdAt: -1 }); // For getting all books sorted by date
bookSchema.index({ rating: -1 }); // For filtering by rating

const Book = mongoose.model("Book", bookSchema);

export default Book;
