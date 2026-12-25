import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startHub } from "./sockets/hub.js";
import { startSimulator } from "./simulator/simulator.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  startHub(server);
  await startSimulator();
};

startServer();