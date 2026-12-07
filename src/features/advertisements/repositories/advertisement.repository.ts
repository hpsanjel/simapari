import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import {
  AdvertisementModel,
  type AdPlacementSlot,
} from "@/lib/mongodb/models";
import type { AdSlotData } from "@/components/layout/ad-slot";

interface AdLean {
  _id: { toString(): string };
  title: string;
  slot: AdPlacementSlot;
  imageUrl?: string;
  mobileImageUrl?: string;
  targetUrl?: string;
  altText?: string;
}

export async function findActiveAdsBySlot(): Promise<
  Partial<Record<AdPlacementSlot, AdSlotData>>
> {
  await connectToDatabase();
  const now = new Date();

  const docs = await AdvertisementModel.find({
    isActive: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  })
    .sort({ updatedAt: -1 })
    .lean<AdLean[]>();

  const result: Partial<Record<AdPlacementSlot, AdSlotData>> = {};

  for (const ad of docs) {
    if (!result[ad.slot]) {
      result[ad.slot] = {
        id: ad._id.toString(),
        title: ad.title,
        imageUrl: ad.imageUrl || undefined,
        mobileImageUrl: ad.mobileImageUrl || undefined,
        targetUrl: ad.targetUrl || undefined,
        altText: ad.altText || undefined,
      };
    }
  }

  return result;
}
