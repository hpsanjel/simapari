import "server-only";

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@/types";
import { connectToDatabase } from "@/lib/mongodb/connection";
import { UserModel } from "@/lib/mongodb/models";

export const SESSION_COOKIE_NAME = "simapari_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  authorProfileId?: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return new TextEncoder().encode(secret);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET (minimum 16 chars) must be configured in production");
  }

  const devFallback = `simapari-dev-session-${process.env.MONGODB_DB_NAME || "local"}`;
  return new TextEncoder().encode(devFallback);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
    authorProfileId: payload.authorProfileId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
      return null;
    }

    return {
      userId: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      role: payload.role as UserRole,
      authorProfileId:
        typeof payload.authorProfileId === "string"
          ? payload.authorProfileId
          : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  const isHttps = Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && isHttps,
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

interface ActiveUserLean {
  _id: { toString(): string };
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  authorProfile?: { toString(): string } | null;
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const decoded = await verifySessionToken(token);
  if (!decoded) {
    return null;
  }

  await connectToDatabase();
  const user = await UserModel.findById(decoded.userId)
    .select("email name role isActive authorProfile")
    .lean<ActiveUserLean | null>();

  if (!user || !user.isActive) {
    return null;
  }

  return {
    userId: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    authorProfileId: user.authorProfile ? user.authorProfile.toString() : undefined,
  };
}
