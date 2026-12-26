import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import atsRoutes from "./routes/atsRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

const allowedOrigins = Array.from(
  new Set(
    [
      process.env.CLIENT_URL,
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ]
      .filter(Boolean)
      .map((origin) => origin.replace(/\/$/, ""))
  )
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleaned = origin.replace(/\/$/, "");
      if (
        allowedOrigins.includes(cleaned) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleaned)
      ) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy: Origin not allowed."));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "2mb" }));

// Ensure DB connection is active (important for Vercel serverless cold starts)
app.use(async (req, res, next) => {
  if (req.path === "/" || req.path === "/api/health") {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: "Database connection unavailable. Check MONGO_URI.",
      error: err.message
    });
  }
});

app.get("/", (req, res) => {
  res.send("ResumeAI API is running!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err.message);
      process.exit(1);
    });
}

export default app;
