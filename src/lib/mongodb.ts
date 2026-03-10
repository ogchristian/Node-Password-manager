import mongoose from "mongoose";

// Ensure 'export' is used before 'const'
export const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Connection error:", error);
  }
};