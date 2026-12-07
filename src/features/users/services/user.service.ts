import "server-only";

import { connectToDatabase } from "@/lib/mongodb/connection";
import { UserModel } from "@/lib/mongodb/models";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createSessionToken, type SessionPayload } from "@/server/auth/session";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "@/server/utils/errors";
import type { UserRole } from "@/types";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  authorProfile?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
}

interface UserLean {
  _id: { toString(): string };
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  isActive: boolean;
  authorProfile?: { toString(): string } | null;
  lastLoginAt?: Date | null;
  createdAt: Date;
}

function mapUser(doc: UserLean): AdminUserItem {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    isActive: doc.isActive,
    authorProfile: doc.authorProfile ? doc.authorProfile.toString() : null,
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<{ session: SessionPayload; token: string }> {
  await connectToDatabase();

  const user = await UserModel.findOne({ email: email.toLowerCase() })
    .select("+passwordHash")
    .lean<UserLean | null>();

  if (!user || !user.passwordHash || !user.isActive) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  await UserModel.updateOne(
    { _id: user._id.toString() },
    { $set: { lastLoginAt: new Date() } }
  );

  const session: SessionPayload = {
    userId: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    authorProfileId: user.authorProfile ? user.authorProfile.toString() : undefined,
  };

  const token = await createSessionToken(session);
  return { session, token };
}

export async function listAllUsers(): Promise<AdminUserItem[]> {
  await connectToDatabase();
  const docs = await UserModel.find({})
    .sort({ createdAt: -1 })
    .lean<UserLean[]>();
  return docs.map(mapUser);
}

export async function createAdminUser(
  input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    authorProfile?: string | null;
  },
  actor: SessionPayload
): Promise<AdminUserItem> {
  if (input.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new ForbiddenError("Only a Super Admin can assign the SUPER_ADMIN role");
  }

  await connectToDatabase();
  const existing = await UserModel.findOne({ email: input.email.toLowerCase() }).lean();
  if (existing) {
    throw new ConflictError("A user with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const created = await UserModel.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: input.role,
    isActive: input.isActive,
    authorProfile: input.authorProfile || null,
  });

  return mapUser(created.toObject() as unknown as UserLean);
}

export async function updateAdminUser(
  id: string,
  input: Partial<{
    name: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    authorProfile?: string | null;
  }>,
  actor: SessionPayload
): Promise<AdminUserItem> {
  await connectToDatabase();
  const doc = await UserModel.findById(id);
  if (!doc) {
    throw new NotFoundError("User not found");
  }

  if (
    (doc.role === "SUPER_ADMIN" || input.role === "SUPER_ADMIN") &&
    actor.role !== "SUPER_ADMIN"
  ) {
    throw new ForbiddenError("Only a Super Admin can modify SUPER_ADMIN accounts");
  }

  if (input.name !== undefined) doc.name = input.name;
  if (input.role !== undefined) doc.role = input.role as UserRole;
  if (input.isActive !== undefined) doc.isActive = input.isActive;
  if (input.authorProfile !== undefined) {
    doc.set("authorProfile", input.authorProfile || null);
  }
  if (input.password) {
    doc.passwordHash = await hashPassword(input.password);
  }

  await doc.save();
  return mapUser(doc.toObject() as unknown as UserLean);
}
