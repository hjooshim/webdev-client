"use client";

import { useState, type FormEvent } from "react";
import { LuFolder, LuFolderPlus } from "react-icons/lu";
import { httpError } from "@/app/http";
import { deleteFolders, saveFolder } from "../../api";
import { useBoard } from "../../BoardLayout";

export default function ManageFoldersPage() {
  const { board, refresh } = useBoard();
  const [newName, setNewName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ id: string; name: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const course = board.course.id;
  const activeSelection = selected.filter((id) => board.folders.some((folder) => folder.id === id));

  async function run(operation: () => Promise<unknown>, finish: () => void) {
    setBusy(true);
    setError("");
    try {
      await operation();
      finish();
      await refresh();
    } catch (requestError) {
      setError(httpError(requestError));
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    void run(() => saveFolder(course, newName), () => setNewName(""));
  }

  return (
    <section className="pz-manage pz-inset">
      <h2>Manage Folders</h2>
      <form className="pz-folder-add" onSubmit={add}>
        <label className="pz-field" htmlFor="pz-folder-name">
          <span>New folder name</span>
          <input id="pz-folder-name" value={newName} maxLength={40} required
            placeholder="Enter a folder name" onChange={(event) => setNewName(event.target.value)} />
        </label>
        <button className="pz-button pz-primary" disabled={busy || !newName.trim()}>
          <LuFolderPlus aria-hidden="true" /> Add Folder
        </button>
      </form>
      {error && <p className="pz-error" role="alert">{error}</p>}
      <ul className="pz-folder-list">
        {board.folders.map((folder) => (
          <li key={folder.id}>
            <input type="checkbox" aria-label={`Select ${folder.name}`} checked={selected.includes(folder.id)}
              onChange={(e) => setSelected((values) => e.target.checked ? [...values, folder.id] :
                values.filter((value) => value !== folder.id))} />
            <LuFolder aria-hidden="true" />
            {editing?.id === folder.id ? (
              <form onSubmit={(event) => {
                event.preventDefault();
                void run(() => saveFolder(course, editing.name, folder.id), () => setEditing(undefined));
              }}>
                <input aria-label={`Rename ${folder.name}`} value={editing.name} maxLength={40} required
                  placeholder="Enter a folder name"
                  onChange={(event) => setEditing({ id: folder.id, name: event.target.value })} />
                <button className="pz-button pz-primary" disabled={busy || !editing.name.trim()}>Save</button>
                <button type="button" className="pz-button" disabled={busy} onClick={() => setEditing(undefined)}>Cancel</button>
              </form>
            ) : (
              <>
                <span>{folder.name}</span>
                <button className="pz-button" type="button" aria-label={`Edit ${folder.name}`}
                  disabled={busy} onClick={() => setEditing(folder)}>Edit</button>
              </>
            )}
          </li>
        ))}
      </ul>
      {!board.folders.length && <p className="pz-empty">No folders yet.</p>}
      <button className="pz-button pz-danger" disabled={busy || !activeSelection.length}
        type="button" onClick={() => {
          if (window.confirm(`Delete ${activeSelection.length} selected folder(s)? Their posts will remain in All folders.`)) {
            void run(() => deleteFolders(course, activeSelection), () => {
              setSelected([]);
              setEditing(undefined);
            });
          }
        }}>Delete selected folders</button>
    </section>
  );
}
