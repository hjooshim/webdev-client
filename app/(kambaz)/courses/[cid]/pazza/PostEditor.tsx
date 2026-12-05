"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { httpError } from "@/app/http";
import { useBoard } from "./BoardLayout";
import RichEditor from "./RichEditor";
import type { Post, PostInput } from "./types";

const toggle = (values: string[], id: string) =>
  values.includes(id) ? values.filter((value) => value !== id) : [...values, id];

export default function PostEditor({ post, folder, onSave, onCancel }: {
  post?: Post;
  folder: string;
  onSave: (values: PostInput) => Promise<void>;
  onCancel: () => void;
}) {
  const { board, home } = useBoard();
  const [type, setType] = useState<PostInput["type"]>(post?.type ?? "question");
  const [audience, setAudience] = useState<PostInput["audience"]>(post?.audience ?? "class");
  const [recipients, setRecipients] = useState(post?.recipients ?? []);
  const [instructors, setInstructors] = useState(post?.instructors ?? false);
  const [folderIds, setFolderIds] = useState(
    post?.folderIds.filter((id) => board.folders.some((match) => match.id === id)) ?? (folder ? [folder] : []),
  );
  const [summary, setSummary] = useState(post?.summary ?? "");
  const [details, setDetails] = useState(post?.details ?? "");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const validRecipients = recipients.filter((id) => board.members.some((person) => person.id === id));
  const needsRecipient = audience === "private" && !instructors && !validRecipients.length;
  const needsFolder = !folderIds.length;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (busy || needsRecipient || needsFolder || !summary.trim() || !details) return;
    setBusy(true);
    setError("");
    try {
      await onSave({ type, audience, recipients: validRecipients, instructors, folderIds, summary, details });
    } catch (requestError) {
      setError(httpError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pz-panel pz-inset">
      <h2>{post ? `Edit ${type}` : "New post"}</h2>
      <form onSubmit={submit} noValidate>
        {!post && (
          <div className="pz-type-tabs" role="tablist" aria-label="Post type">
            {(["question", "note"] as const).map((option) => (
              <button key={option} type="button" role="tab" id={`pz-type-${option}`}
                aria-selected={type === option} aria-controls="pz-post-fields"
                tabIndex={type === option ? 0 : -1}
                onClick={() => setType(option)}
                onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? "question" : event.key === "End" ? "note"
                    : option === "question" ? "note" : "question";
                  setType(next);
                  event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#pz-type-${next}`)?.focus();
                }}>{option === "question" ? "Question" : "Note"}</button>
            ))}
          </div>
        )}
        <div id="pz-post-fields" className="pz-post-fields"
          role={post ? undefined : "tabpanel"} aria-labelledby={post ? undefined : `pz-type-${type}`}>
          <fieldset>
            <legend>Post to</legend>
            <div className="pz-pills">
              <label><input type="radio" name="audience" checked={audience === "class"} onChange={() => setAudience("class")} /> Entire Class</label>
              <label><input type="radio" name="audience" checked={audience === "private"} onChange={() => setAudience("private")} /> Individual Students/Instructors</label>
            </div>
            {audience === "private" && <fieldset className="pz-recipients">
              <legend>Recipients</legend>
              <label><input type="checkbox" checked={instructors} onChange={(e) => setInstructors(e.target.checked)} /> Instructors</label>
              {board.members.map((person) => (
                <label key={person.id}><input type="checkbox" checked={recipients.includes(person.id)}
                  onChange={() => setRecipients(toggle(recipients, person.id))} /> {person.name}{person.instructor ? " (Instructor)" : ""}</label>
              ))}
              {submitted && needsRecipient && <p className="pz-error" role="alert">Select at least one recipient.</p>}
            </fieldset>}
          </fieldset>
          <fieldset>
            <legend>Select folders</legend>
            <div className="pz-pills">
              {board.folders.map(({ id, name }) => (
                <label key={id}><input type="checkbox" checked={folderIds.includes(id)}
                  onChange={() => setFolderIds(toggle(folderIds, id))} /> {name}</label>
              ))}
            </div>
            {submitted && needsFolder && <p className="pz-error" role="alert">Select at least one folder.</p>}
            {board.actor.instructor && <Link href={`${home}/manage/folders`}>Manage and reorder folders</Link>}
          </fieldset>
          <label className="pz-field">
            <span>Summary <small>{summary.length}/100</small></span>
            <input value={summary} maxLength={100} onChange={(e) => setSummary(e.target.value)}
              placeholder="A short title for your post" required aria-invalid={submitted && !summary.trim()} />
          </label>
          {submitted && !summary.trim() && <p className="pz-error" role="alert">Enter a summary.</p>}
          <div className="pz-field">
            <label>Details</label>
            <RichEditor initial={post?.details} label="Details" hint="Add the details of your post…" onChange={setDetails} />
          </div>
          {submitted && !details && <p className="pz-error" role="alert">Enter details for your post.</p>}
          {error && <p className="pz-error" role="alert">{error}</p>}
          <div className="pz-actions">
            <button className="pz-button pz-primary" disabled={busy}>{busy ? "Saving…" :
              post ? "Save Changes" : type === "note" ? "Post My Note" : "Post My Question"}</button>
            <button className="pz-button" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </form>
    </section>
  );
}
