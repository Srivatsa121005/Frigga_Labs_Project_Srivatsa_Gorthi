import express from "express";
import { listUsers } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = express.Router();
router.get("/", protect, asyncHandler(listUsers));
export default router;
