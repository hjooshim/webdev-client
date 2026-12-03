"use client";

import { useEffect, useState, type FormEvent } from "react";
import { httpError } from "@/app/http";
import { useRequest } from "@/app/useRequest";
import { createUser, deleteUser, findUser, findUsers, updateUser } from "../../client";
import type { User } from "../../store/types";
import UserEditor, { roles } from "./UserEditor";
import UserSummary from "./UserSummary";

const input = "min-w-0 rounded border border-neutral-400 px-2 py-1";
const initialFilters = { name: "", role: "" };

export default function UsersDirectory({
  admin, onUpdate,
}: {
  admin?: User;
  onUpdate?: (user: User) => void;
}) {
  const [rows, setRows] = useState<User[]>();
  const [draftName, setDraftName] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [loadError, setLoadError] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<User>();
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const { run, pending, error } = useRequest();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    findUsers(filters, signal)
      .then((users) => {
        if (!signal.aborted) {
          setRows(users);
          setLoadError("");
        }
      })
      .catch((requestError) => {
        if (!signal.aborted) setLoadError(httpError(requestError));
      });
    return () => controller.abort();
  }, [filters, revision]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({ ...filters, name: draftName.trim() });
  }

  function closeDetails() {
    setSelected(undefined);
    setEditing(false);
    setCreating(false);
  }

  function openDetails(id: string) {
    void run(async () => {
      const user = await findUser(id);
      setCreating(false);
      setEditing(false);
      setSelected(user);
    });
  }

  function save(draft: User & { password: string }) {
    void run(async () => {
      const user = draft._id ? await updateUser(draft) : await createUser(draft);
      if (user._id === admin?._id) onUpdate?.(user);
      closeDetails();
      setRevision((value) => value + 1);
    });
  }

  return (
    <div className="space-y-3">
      <form onSubmit={search} className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-0 gap-1">
          Name
          <input className={input} type="search" placeholder="Search people" maxLength={100} value={draftName} onChange={(event) => setDraftName(event.target.value)} />
        </label>
        <label className="grid gap-1">
          Role
          <select className={input} value={filters.role} onChange={(event) => setFilters({ ...filters, role: event.target.value })}>
            <option value="">All roles</option>
            {roles.map((role) => <option key={role}>{role}</option>)}
          </select>
        </label>
        <button type="submit" className="rounded border px-3 py-1">Search</button>
        {admin && (
          <button type="button" disabled={pending} className="rounded bg-red-700 px-3 py-1 text-white" onClick={() => {
            closeDetails();
            setCreating(true);
          }}>
            Add user
          </button>
        )}
      </form>

      {(loadError || error) && <p role="alert" className="text-red-700">{error || loadError}</p>}
      {!rows && !loadError && <p role="status">Loading users…</p>}
      {rows?.length === 0 && <p>No users match these filters.</p>}

      {(creating || selected) && (
        <section aria-label={creating ? "New user" : "User details"} className="max-w-xl space-y-3 rounded border border-neutral-300 p-3">
          <h4 className="font-semibold">{creating ? "New user" : "User details"}</h4>
          {creating || editing ? (
            <UserEditor
              key={selected?._id ?? "new"}
              user={selected}
              pending={pending}
              canChangeRole={selected?._id !== admin?._id}
              onSave={save}
              onCancel={creating ? closeDetails : () => setEditing(false)}
            />
          ) : selected && (
            <>
              <UserSummary user={selected} />
              <div className="flex gap-2">
                <button type="button" disabled={pending} onClick={closeDetails} className="rounded border px-2 py-1">Close details</button>
                {admin && (
                  <>
                    <button type="button" disabled={pending} onClick={() => setEditing(true)} className="rounded border px-2 py-1">Edit user</button>
                    {selected._id !== admin._id && (
                      <button type="button" disabled={pending} className="rounded bg-red-700 px-2 py-1 text-white" onClick={() => void run(async () => {
                        await deleteUser(selected._id);
                        closeDetails();
                        setRevision((value) => value + 1);
                      })}>
                        Delete user
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {!!rows?.length && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-300">
                <th scope="col" className="p-2">Name</th>
                <th scope="col" className="p-2">Username</th>
                <th scope="col" className="p-2">Role</th>
                {admin && <th scope="col" className="p-2">Email</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => (
                <tr key={user._id} className="odd:bg-neutral-50">
                  <td className="p-2">
                    <button type="button" disabled={pending} className="text-blue-700 underline" onClick={() => openDetails(user._id)}>
                      {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.username}
                    </button>
                  </td>
                  <td className="p-2">{user.username}</td>
                  <td className="p-2">{user.role}</td>
                  {admin && <td className="p-2">{user.email}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
