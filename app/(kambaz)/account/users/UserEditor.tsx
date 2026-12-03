"use client";

import { useState, type FormEvent } from "react";
import type { User } from "../../store/types";
import { emptyUser } from "../AccountContext";

export const roles = ["STUDENT", "TA", "FACULTY", "ADMIN", "USER"];

type UserDraft = User & { password: string };

export default function UserEditor({
  user, pending, canChangeRole, onSave, onCancel,
}: {
  user?: User;
  pending: boolean;
  canChangeRole: boolean;
  onSave: (draft: UserDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<UserDraft>(user ? { ...user, password: "" } : emptyUser);
  const fields = [
    { key: "firstName", label: "First name", type: "text", required: true },
    { key: "lastName", label: "Last name", type: "text", required: true },
    { key: "username", label: "Username", type: "text", required: true },
    { key: "password", label: user ? "New password (optional)" : "Password", type: "password", required: !user },
    { key: "email", label: "Email", type: "email", required: false },
    { key: "section", label: "Section", type: "text", required: false },
  ] as const;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(draft);
  }

  return (
    <form className="space-y-3" onSubmit={save}>
      <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
        {fields.map(({ key, label, type, required }) => (
          <label className="grid gap-1" key={key}>
            {label}
            <input
              className="min-w-0 rounded border border-neutral-400 px-2 py-1"
              type={type}
              required={required}
              autoComplete={key === "password" ? "new-password" : undefined}
              value={draft[key]}
              onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
            />
          </label>
        ))}
        {canChangeRole && (
          <label className="grid gap-1">
            Role
            <select className="rounded border border-neutral-400 px-2 py-1" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>
          </label>
        )}
      </fieldset>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="rounded bg-red-700 px-3 py-1.5 text-white disabled:opacity-50">
          {user ? "Save user" : "Create user"}
        </button>
        <button type="button" disabled={pending} onClick={onCancel} className="rounded border px-3 py-1.5">Cancel</button>
      </div>
    </form>
  );
}
