"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { USER_ROLES } from "@/constants";
import type { AdminUserItem } from "@/features/users/services/user.service";
import type { AdminAuthorItem } from "@/features/authors/services/admin-author.service";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface UsersManagerProps {
  users: AdminUserItem[];
  authors: AdminAuthorItem[];
  currentUserRole: UserRole;
}

export function UsersManager({
  users,
  authors,
  currentUserRole,
}: UsersManagerProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("JOURNALIST");
  const [authorProfile, setAuthorProfile] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const availableRoles =
    currentUserRole === "SUPER_ADMIN"
      ? USER_ROLES
      : USER_ROLES.filter((r) => r !== "SUPER_ADMIN");

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          isActive: true,
          authorProfile: authorProfile || null,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to create user");
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      setAuthorProfile("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (user: AdminUserItem) => {
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    if (!res.ok) {
      const json = (await res.json()) as { error?: { message: string } };
      setError(json.error?.message || "Unable to update user");
      return;
    }
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-sm border border-border bg-background p-5 lg:col-span-4"
      >
        <h2 className="font-heading text-lg font-bold">Add Newsroom Account</h2>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          required
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          required
          type="password"
          minLength={8}
          placeholder="Initial Password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
        >
          {availableRoles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          value={authorProfile}
          onChange={(e) => setAuthorProfile(e.target.value)}
          className="h-8 w-full rounded-sm border border-input bg-background px-2.5 text-sm"
        >
          <option value="">Linked Author Profile (Optional)</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={saving} className="w-full">
          Create User
        </Button>
      </form>

      <div className="rounded-sm border border-border bg-background p-5 lg:col-span-8">
        <h2 className="mb-3 font-heading text-lg font-bold">Users &amp; Roles</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-ink-muted">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-medium">{u.name}</td>
                  <td className="py-2.5 pr-3 text-ink-secondary">{u.email}</td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-sm bg-surface-elevated px-2 py-0.5 text-xs font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(u)}
                      className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${
                        u.isActive
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-destructive/15 text-destructive"
                      }`}
                    >
                      {u.isActive ? "Active" : "Disabled"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
