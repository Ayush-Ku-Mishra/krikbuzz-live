import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import { startHub } from "./sockets/hub.js";
import { startSimulator } from "./simulator/simulator.js";
import { seedAdmin } from "./services/authService.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  // Create or update admin account
  await seedAdmin();

  // Start HTTP server
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Start WebSocket server
  startHub(server);

  // Start cricket match simulator
  await startSimulator();
};

startServer();
