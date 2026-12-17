import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Issue from "../models/Issue.js";

export const addComment = async (req, res) => {
  const { id } = req.params;
  const { text } = req.body || {};
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ success: false, message: "Comment text is required" });
  if (!(await Issue.exists({ _id: id }))) return res.status(404).json({ success: false, message: "Issue not found" });
  const comment = await Comment.create({ issue: id, author: req.user._id, text });
  res.status(201).json({ success: true, comment: await comment.populate("author", "name email role") });
};

export const listComments = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  if (!(await Issue.exists({ _id: id }))) return res.status(404).json({ success: false, message: "Issue not found" });
  const comments = await Comment.find({ issue: id }).populate("author", "name email role").sort({ createdAt: 1 });
  res.json({ success: true, comments });
};
