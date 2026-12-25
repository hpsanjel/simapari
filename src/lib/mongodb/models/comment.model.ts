import "server-only";

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type CommentStatus = "pending" | "approved" | "rejected" | "spam";

export interface ICommentReply {
  body: string;
  authorName: string;
  repliedBy?: Types.ObjectId | null;
  repliedAt: Date;
}

export interface IComment extends Document {
  article: Types.ObjectId;
  authorName: string;
  authorEmail: string;
  body: string;
  status: CommentStatus;
  moderatedBy?: Types.ObjectId | null;
  adminReply?: ICommentReply | null;
  createdAt: Date;
  updatedAt: Date;
}

const commentReplySchema = new Schema<ICommentReply>(
  {
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    authorName: { type: String, required: true, trim: true, maxlength: 100 },
    repliedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    repliedAt: { type: Date, required: true },
  },
  { _id: false }
);

const commentSchema = new Schema<IComment>(
  {
    article: { type: Schema.Types.ObjectId, ref: "Article", required: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, required: true, trim: true, lowercase: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "spam"],
      default: "pending",
      required: true,
    },
    moderatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    adminReply: { type: commentReplySchema, default: null },
  },
  { timestamps: true }
);

commentSchema.index({ article: 1, status: 1, createdAt: -1 });
commentSchema.index({ status: 1, createdAt: -1 });

export const CommentModel: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
