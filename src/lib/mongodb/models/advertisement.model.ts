import "server-only";

import mongoose, { Schema, type Document, type Model } from "mongoose";
import { AD_PLACEMENT_SLOTS, type AdPlacementSlot } from "@/constants/ads";

export type { AdPlacementSlot };

export interface IAdvertisement extends Document {
  title: string;
  slot: AdPlacementSlot;
  imageUrl?: string;
  mobileImageUrl?: string;
  targetUrl?: string;
  altText?: string;
  isActive: boolean;
  startsAt?: Date | null;
  endsAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const advertisementSchema = new Schema<IAdvertisement>(
  {
    title: { type: String, required: true, trim: true },
    slot: {
      type: String,
      enum: AD_PLACEMENT_SLOTS,
      required: true,
    },
    imageUrl: { type: String, trim: true },
    mobileImageUrl: { type: String, trim: true },
    targetUrl: { type: String, trim: true },
    altText: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
  },
  { timestamps: true }
);

advertisementSchema.index({ slot: 1, isActive: 1 });

export const AdvertisementModel: Model<IAdvertisement> =
  mongoose.models.Advertisement ||
  mongoose.model<IAdvertisement>("Advertisement", advertisementSchema);
