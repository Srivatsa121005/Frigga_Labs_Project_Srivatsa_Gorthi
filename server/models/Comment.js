import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  issue: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: [true, "Comment text is required"], trim: true, maxlength: 5000 },
}, { timestamps: { createdAt: true, updatedAt: false } });

export default mongoose.models.Comment || mongoose.model("Comment", commentSchema);
