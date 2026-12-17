import User from "../models/User.js";

export const listUsers = async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const filter = search
    ? { $or: [
        { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
        { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      ] }
    : {};
  const users = await User.find(filter).select("name email role createdAt").sort({ name: 1 }).limit(100);
  res.json({ success: true, users });
};
