import mongoose from "mongoose";
import { logger } from "./logger.js";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info(`Database connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error("Error connecting to database:", error);
    process.exit(1); // exit with failure
  }
};
