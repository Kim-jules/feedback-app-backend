import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    category: {
      type: String,
      enum: ["Tech", "Music", "Sports", "Art", "News", "Education", "General"],
      default: "General",
    },
    mediaType: {
      type: String,
      enum: ["image", "video", "audio"],
      default: null,
    },
    mediaUrl: {
      type: String,
      default: null,
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.models.Post || mongoose.model("Post", postSchema);
