import "server-only";

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { UserRole } from "@/types";

export interface IAuditLog extends Document {
  actor: Types.ObjectId;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: "article" | "category" | "author" | "user" | "media" | "comment" | "advertisement" | "settings";
  targetId: string;
  summary: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorName: { type: String, required: true, trim: true },
    actorRole: {
      type: String,
      enum: ["SUPER_ADMIN", "ADMIN", "EDITOR", "JOURNALIST", "CONTRIBUTOR"],
      required: true,
    },
    action: { type: String, required: true, trim: true },
    targetType: {
      type: String,
      enum: ["article", "category", "author", "user", "media", "comment", "advertisement", "settings"],
      required: true,
    },
    targetId: { type: String, required: true },
    summary: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ targetType: 1, targetId: 1 });

export const AuditLogModel: Model<IAuditLog> =
  mongoose.models.AuditLog ||
  mongoose.model<IAuditLog>("AuditLog", auditLogSchema);
