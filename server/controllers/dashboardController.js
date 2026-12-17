import Issue from "../models/Issue.js";

export const getDashboardStats = async (req, res) => {
  const [counts, totalIssues, recentIssues] = await Promise.all([
    Issue.aggregate([{ $group: { _id: null, total: { $sum: 1 }, open: { $sum: { $cond: [{ $eq: ["$status", "Open"] }, 1, 0] } }, inProgress: { $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] } }, testing: { $sum: { $cond: [{ $eq: ["$status", "Testing"] }, 1, 0] } }, resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } }, critical: { $sum: { $cond: [{ $eq: ["$priority", "Critical"] }, 1, 0] } }, high: { $sum: { $cond: [{ $eq: ["$priority", "High"] }, 1, 0] } } } }]),
    Issue.countDocuments(),
    Issue.find().sort({ createdAt: -1 }).limit(5).populate("assignedTo", "name email").populate("createdBy", "name email"),
  ]);
  const { total = 0, open = 0, inProgress = 0, testing = 0, resolved = 0, critical = 0, high = 0 } = counts[0] || {};
  res.json({ success: true, stats: { totalIssues: totalIssues ?? total, openIssues: open, inProgressIssues: inProgress, testingIssues: testing, resolvedIssues: resolved, criticalIssues: critical, highPriorityIssues: high, recentIssues } });
};
