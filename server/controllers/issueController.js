import mongoose from "mongoose";
import Issue from "../models/Issue.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";

const fields = ["title", "description", "category", "priority", "status"];
const validObjectId = (id) => mongoose.isValidObjectId(id);
const issueQuery = () => Issue.find().populate("assignedTo", "name email role").populate("createdBy", "name email role");
const getIssue = (id) => Issue.findById(id).populate("assignedTo", "name email role").populate("createdBy", "name email role");

export const createIssue = async (req, res) => {
  const { title, description, category, priority, status } = req.body || {};
  if ([title, description, category].some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ success: false, message: "Title, description and category are required" });
  }
  const issue = await Issue.create({ title, description, category, priority, status, createdBy: req.user._id });
  res.status(201).json({ success: true, issue: await getIssue(issue._id) });
};

export const listIssues = async (req, res) => {
  const { q, status, priority, category, assignedTo } = req.query;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ success: false, message: "page must be positive and limit must be between 1 and 100" });
  }
  if (q !== undefined && typeof q !== "string") return res.status(400).json({ success: false, message: "q must be a string" });
  if (status && !["Open", "In Progress", "Testing", "Resolved"].includes(status)) return res.status(400).json({ success: false, message: "Invalid status filter" });
  if (priority && !["Low", "Medium", "High", "Critical"].includes(priority)) return res.status(400).json({ success: false, message: "Invalid priority filter" });
  if (category && !["Bug", "Feature", "Improvement"].includes(category)) return res.status(400).json({ success: false, message: "Invalid category filter" });
  if (assignedTo && !validObjectId(assignedTo)) return res.status(400).json({ success: false, message: "Invalid assignee id" });

  const filter = {};
  if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (assignedTo) filter.assignedTo = assignedTo;

  const [issues, total] = await Promise.all([
    issueQuery().find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Issue.countDocuments(filter),
  ]);
  res.json({ success: true, issues, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
};

export const getIssueById = async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  const issue = await getIssue(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: "Issue not found" });
  res.json({ success: true, issue });
};

export const updateIssue = async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  const body = req.body || {};
  const unknown = Object.keys(body).filter((key) => !fields.includes(key));
  if (unknown.length) return res.status(400).json({ success: false, message: `Unsupported fields: ${unknown.join(", ")}` });
  if (!Object.keys(body).length) return res.status(400).json({ success: false, message: "Provide at least one field to update" });
  for (const value of Object.values(body)) {
    if (typeof value !== "string" || !value.trim()) return res.status(400).json({ success: false, message: "Issue fields must be non-empty strings" });
  }
  const issue = await Issue.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true })
    .populate("assignedTo", "name email role").populate("createdBy", "name email role");
  if (!issue) return res.status(404).json({ success: false, message: "Issue not found" });
  res.json({ success: true, issue });
};

export const deleteIssue = async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: "Issue not found" });
  const deletedComments = await Comment.deleteMany({ issue: issue._id });
  res.status(200).json({ success: true, message: "Issue deleted", deletedComments: deletedComments.deletedCount });
};

export const assignIssue = async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid issue id" });
  const assignedTo = req.body?.assignedTo;
  if (assignedTo !== null && !validObjectId(assignedTo)) return res.status(400).json({ success: false, message: "Provide a valid assignedTo user id or null" });
  if (assignedTo && !(await User.exists({ _id: assignedTo }))) return res.status(404).json({ success: false, message: "Assignee not found" });
  const issue = await Issue.findByIdAndUpdate(req.params.id, { assignedTo }, { new: true, runValidators: true })
    .populate("assignedTo", "name email role").populate("createdBy", "name email role");
  if (!issue) return res.status(404).json({ success: false, message: "Issue not found" });
  res.json({ success: true, issue });
};
