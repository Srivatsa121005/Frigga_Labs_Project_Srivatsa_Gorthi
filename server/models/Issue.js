import mongoose from "mongoose";

const issueSchema = new mongoose.Schema({
  title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 160 },
  description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 10000 },
  category: { type: String, enum: ["Bug", "Feature", "Improvement"], required: true },
  priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium", required: true },
  status: { type: String, enum: ["Open", "In Progress", "Testing", "Resolved"], default: "Open", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

issueSchema.index({ title: "text" });

export default mongoose.models.Issue || mongoose.model("Issue", issueSchema);
