import mongoose from "mongoose";

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is not defined.");
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then((conn) => {
        console.log("MongoDB Connected Successfully");
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error("MongoDB Error:", error.message);
        throw error;
      });
  }

  await cachedPromise;
  return mongoose.connection;
};

export default connectDB;
