import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import matchRoutes from "./routes/matchRoutes.js";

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

app.use("/api/matches", matchRoutes);

const currentFolder = path.dirname(fileURLToPath(import.meta.url));

const clientFolder = path.join(currentFolder, "../../client/dist");

app.use(express.static(clientFolder));

export default app;
