import { Suspense } from "react";
import { requireSession } from "@/server/auth/guards";
import { listAllUsers } from "@/features/users/services/user.service";
import { listAllAuthors } from "@/features/authors/services/admin-author.service";
import { UsersManager } from "@/components/admin/users-manager";
import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton";

async function AdminUsersContent() {
  const session = await requireSession("users:manage");
  const [users, authors] = await Promise.all([
    listAllUsers(),
    listAllAuthors(),
  ]);

  return (
    <UsersManager
      users={users}
      authors={authors}
      currentUserRole={session.role}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          User &amp; Role Management
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure newsroom accounts and server-enforced RBAC roles.
        </p>
      </div>
      <Suspense fallback={<AdminPageSkeleton />}>
        <AdminUsersContent />
      </Suspense>
    </div>
  );
}
