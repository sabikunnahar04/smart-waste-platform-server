
import express from "express";
import { sendMessage } from "../controllers/ai.controller.js";

const router = express.Router();

router.post("/chat", sendMessage);

export default router;
