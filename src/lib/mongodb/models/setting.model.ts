import "server-only";

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISetting extends Document {
  key: string;
  siteName: string;
  siteTagline: string;
  footerAbout: string;
  contactEmail: string;
  breakingTickerEnabled: boolean;
  socialLinks: {
    facebook?: string;
    x?: string;
    youtube?: string;
    instagram?: string;
  };
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    siteName: { type: String, default: "Simapari" },
    siteTagline: { type: String, default: "Independent Digital Newspaper" },
    footerAbout: {
      type: String,
      default:
        "Simapari delivers independent, credible bilingual journalism covering Nepal, South Asia, and global affairs.",
    },
    contactEmail: { type: String, default: "newsroom@simapari.com" },
    breakingTickerEnabled: { type: Boolean, default: true },
    socialLinks: {
      facebook: { type: String },
      x: { type: String },
      youtube: { type: String },
      instagram: { type: String },
    },
  },
  { timestamps: true }
);

export const SettingModel: Model<ISetting> =
  mongoose.models.Setting || mongoose.model<ISetting>("Setting", settingSchema);
