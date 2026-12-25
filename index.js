import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { connectDB } from "./src/config/db.js";
import { createAuth } from "./src/config/auth.js";
import verifyToken from "./src/middlewares/verifyToken.js";
import verifyRole from "./src/middlewares/verifyRole.js";
import router from "./src/routes/index.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

const startServer = async () => {
  await connectDB();

  const auth = createAuth();

  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json());

  // Main API Routes
  app.use("/api", router);

  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Smart Waste Platform API is running!",
    });
  });

  // Protected Test API
  app.get("/api/test-protected", verifyToken, (req, res) => {
    res.status(200).json({
      success: true,
      message: "You are authenticated!",
      user: req.user,
    });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();