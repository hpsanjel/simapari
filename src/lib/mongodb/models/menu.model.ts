import "server-only";

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface MenuItemField {
  label: string;
  href: string;
  order: number;
  openInNewTab?: boolean;
}

export interface IMenu extends Document {
  name: string;
  location: "primary" | "footer";
  items: MenuItemField[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSubSchema = new Schema<MenuItemField>(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    openInNewTab: { type: Boolean, default: false },
  },
  { _id: false }
);

const menuSchema = new Schema<IMenu>(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, enum: ["primary", "footer"], required: true, unique: true },
    items: { type: [menuItemSubSchema], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MenuModel: Model<IMenu> =
  mongoose.models.Menu || mongoose.model<IMenu>("Menu", menuSchema);
