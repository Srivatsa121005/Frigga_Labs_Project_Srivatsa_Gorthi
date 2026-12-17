import express from "express";
import { assignIssue, createIssue, deleteIssue, getIssueById, listIssues, updateIssue } from "../controllers/issueController.js";
import { addComment, listComments } from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = express.Router();
router.use(protect);
router.route("/").post(asyncHandler(createIssue)).get(asyncHandler(listIssues));
router.route("/:id").get(asyncHandler(getIssueById)).put(asyncHandler(updateIssue)).delete(asyncHandler(deleteIssue));
router.patch("/:id/assign", asyncHandler(assignIssue));
router.route("/:id/comments").post(asyncHandler(addComment)).get(asyncHandler(listComments));
export default router;
