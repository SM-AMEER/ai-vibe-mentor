import "dotenv/config";

import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";

import plannerRoutes from "./routes/planner.js";
import learningRoutes from "./routes/learning.js";
import buildRoutes from "./routes/build.js";
import debugRoutes from "./routes/debug.js";
import quizRoutes from "./routes/quiz.js";
import progressRoutes from "./routes/progress.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// API routes
app.use("/api/projects", plannerRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/build", buildRoutes);
app.use("/api/debug", debugRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/progress", progressRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB FIRST.
// Only start Express after the database connection succeeds.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[server] listening on :${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[server] Startup failed:", err.message);
    process.exit(1);
  });