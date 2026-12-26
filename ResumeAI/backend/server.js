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

const requireDB = async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message:
        "Database connection unavailable. Please configure MONGO_URI in your environment variables.",
      error: err.message
    });
  }
};

// Best-effort DB connect for endpoints that can work without persistence
const optionalDB = async (req, res, next) => {
  if (!process.env.MONGO_URI) {
    return next();
  }
  try {
    await connectDB();
  } catch {
    // Allow stateless ATS analysis / rewriting / PDF extraction to proceed
  }
  return next();
};

app.get("/", (req, res) => {
  res.send("ResumeAI API is running!");
});

app.get("/api/health", (req, res) => {
  const aiEngine = process.env.OPENAI_API_KEY
    ? "openai"
    : process.env.GEMINI_API_KEY
      ? "gemini"
      : "built-in-nlp";

  res.status(200).json({
    success: true,
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    mongoConfigured: Boolean(process.env.MONGO_URI),
    aiEngine
  });
});

app.use("/api/auth", requireDB, authRoutes);
app.use("/api/resumes", requireDB, resumeRoutes);
app.use("/api/dashboard", requireDB, dashboardRoutes);
app.use("/api/ats/history", requireDB);
app.use("/api/ats", optionalDB, atsRoutes);
app.use("/api/upload", uploadRoutes);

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
