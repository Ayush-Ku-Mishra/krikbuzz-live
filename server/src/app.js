import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

const currentFolder = path.dirname(fileURLToPath(import.meta.url));

const clientFolder = path.join(currentFolder, "../../client/dist");

app.use(express.static(clientFolder));

export default app;
