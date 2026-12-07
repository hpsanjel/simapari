import "server-only";

import { hasPermission, type Permission } from "@/config/permissions";
import type { UserRole } from "@/types";
import { ForbiddenError, UnauthorizedError } from "@/server/utils/errors";
import { getCurrentSession, type SessionPayload } from "./session";

export async function requireSession(
  requiredPermission?: Permission
): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new UnauthorizedError("Please sign in to access the newsroom");
  }

  if (requiredPermission && !hasPermission(session.role, requiredPermission)) {
    throw new ForbiddenError("Your role does not permit this action");
  }

  return session;
}

export async function requireRole(
  allowedRoles: readonly UserRole[]
): Promise<SessionPayload> {
  const session = await requireSession();
  if (!allowedRoles.includes(session.role)) {
    throw new ForbiddenError("Insufficient role permissions");
  }
  return session;
}
