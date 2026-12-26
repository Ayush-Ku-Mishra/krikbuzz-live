import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import matchRoutes from "./routes/matchRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import Match from "./models/Match.js";

const app = express();

// Trust proxy (required for real visitor IP behind Render)
app.set("trust proxy", 1);

// Middlewares
app.use(cors());
app.use(express.json());

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

app.get("/api/matches/:id/summary", async (req, res) => {
  const match = await Match.findOne({ matchId: req.params.id }).lean();
  res.json({ summary: match?.summary ?? null });
});

// API Routes
app.use("/api/matches", matchRoutes);
app.use("/api/auth", authRoutes);

// Serve React frontend
const currentFolder = path.dirname(fileURLToPath(import.meta.url));
const clientFolder = path.join(currentFolder, "../../client/dist");

app.use(express.static(clientFolder));

// Global Error Handler
app.use((err, req, res, next) => {
  // Handle duplicate email or other duplicate unique-field errors
  if (err.code === 11000) {
    return res.status(409).json({
      message: "Email already registered",
    });
  }

  console.error(err);

  res.status(err.status || 500).json({
    message: "Something went wrong",
  });
});

export default app;
