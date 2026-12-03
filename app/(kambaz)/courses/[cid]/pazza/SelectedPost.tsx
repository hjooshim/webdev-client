"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { LuArrowLeft, LuEllipsis, LuEye, LuLockKeyhole } from "react-icons/lu";
import { httpError } from "@/app/http";
import { addComment, deleteAnswer, deleteComment, deletePost, openPost, saveAnswer, savePost, updateComment } from "./api";
import { useBoard } from "./BoardLayout";
import { formatTimestamp } from "./dates";
import PostEditor from "./PostEditor";
import RichEditor from "./RichEditor";
import type { Answer, Comment, Participant, Post } from "./types";

function Actions({ label, edit, remove, disabled }: {
  label: string; edit: () => void; remove: () => void; disabled?: boolean;
}) {
  return (
    <details className="pz-menu">
      <summary aria-label={`${label} actions`} title="Actions"><LuEllipsis aria-hidden="true" /></summary>
      <div>
        <button type="button" disabled={disabled} onClick={(event) => {
          event.currentTarget.closest("details")?.removeAttribute("open");
          edit();
        }}>Edit</button>
        <button type="button" disabled={disabled} className="pz-danger" onClick={(event) => {
          event.currentTarget.closest("details")?.removeAttribute("open");
          remove();
        }}>Delete</button>
      </div>
    </details>
  );
}

function Attribution({ person, date }: { person: Participant; date: string }) {
  return (
    <div className="pz-attribution">
      <strong>{person.name}</strong>
      <span>{person.instructor ? "Instructor" : "Student"}</span>
      <time dateTime={date}>{formatTimestamp(date)}</time>
    </div>
  );
}

function RichContent({ details }: { details: string }) {
  // The API sanitizes rich text before storing it.
  return <div className="pz-rich" dangerouslySetInnerHTML={{ __html: details }} />;
}

function AnswerForm({ initial, label, save, cancel, busy }: {
  initial?: string; label: string; save: (value: string) => Promise<boolean>; cancel: () => void; busy: boolean;
}) {
  const [details, setDetails] = useState(initial ?? "");
  const [empty, setEmpty] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!details) {
      setEmpty(true);
      return;
    }
    if (await save(details)) cancel();
  }

  return (
    <form className="pz-reply-form" onSubmit={submit}>
      <RichEditor initial={initial} label={label} hint="Write your answer…" onChange={setDetails} />
      {empty && !details && <p className="pz-error" role="alert">Enter an answer.</p>}
      <div className="pz-actions">
        <button className="pz-button pz-primary" disabled={busy}>{initial ? "Save Answer" : "Post Answer"}</button>
        <button className="pz-button" type="button" onClick={cancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function CommentForm({ initial = "", label, button, save, cancel, busy }: {
  initial?: string; label: string; button: string; save: (value: string) => Promise<boolean>;
  cancel?: () => void; busy: boolean;
}) {
  const [text, setText] = useState(initial);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() && await save(text)) {
      setText("");
      cancel?.();
    }
  }

  return (
    <form className="pz-reply-form" onSubmit={submit}>
      <label className="pz-field">
        <span>{label}</span>
        <textarea rows={2} value={text} maxLength={4000} required
          placeholder={label === "Reply" ? "Write a reply…" : "Write a follow-up…"}
          onChange={(event) => setText(event.target.value)} />
      </label>
      <div className="pz-actions">
        <button className="pz-button pz-primary" disabled={busy || !text.trim()}>{button}</button>
        {cancel && <button className="pz-button" type="button" onClick={cancel} disabled={busy}>Cancel</button>}
      </div>
    </form>
  );
}

type UpdatePost = (operation: () => Promise<Post>) => Promise<boolean>;

function Discussion({ post, update, busy }: { post: Post; update: UpdatePost; busy: boolean }) {
  const { board } = useBoard();
  const byParent = useMemo(() => {
    const groups = new Map<string, Comment[]>();
    for (const comment of post.comments) {
      const parent = comment.parentId ?? "";
      const children = groups.get(parent) ?? [];
      children.push(comment);
      groups.set(parent, children);
    }
    return groups;
  }, [post.comments]);

  return (
    <section className="pz-panel pz-inset">
      <h3>Follow-up discussion</h3>
      <CommentForm label="Start a new follow-up discussion" button="Post Follow-up" busy={busy}
        save={(text) => update(() => addComment(board.course.id, post.id, text))} />
      {byParent.get("")?.map((comment) => (
        <DiscussionMessage key={comment.id} comment={comment} byParent={byParent}
          postId={post.id} update={update} busy={busy} />
      ))}
    </section>
  );
}

function DiscussionMessage({ comment, byParent, postId, update, busy, depth = 0 }: {
  comment: Comment; byParent: Map<string, Comment[]>; postId: string; update: UpdatePost; busy: boolean; depth?: number;
}) {
  const { board } = useBoard();
  const [mode, setMode] = useState<"edit" | "reply" | null>(null);
  const course = board.course.id;
  const canEdit = board.actor.instructor || board.actor.id === comment.author.id;
  const root = !comment.parentId;

  return (
    <article className="pz-comment">
      <div className="pz-section-top">
        <Attribution person={comment.author} date={comment.createdAt} />
        {canEdit && <Actions label="Discussion message" disabled={busy} edit={() => setMode("edit")} remove={() => {
          if (window.confirm("Delete this message and its replies?")) {
            void update(() => deleteComment(course, postId, comment.id));
          }
        }} />}
      </div>
      {root && (
        <div className="pz-resolution" role="group" aria-label="Discussion status">
          {[false, true].map((resolved) => (
            <button key={String(resolved)} type="button" disabled={busy}
              aria-pressed={comment.resolved === resolved} onClick={() => {
                void update(() => updateComment(course, postId, comment.id, { resolved }));
              }}>{resolved ? "Resolved" : "Unresolved"}</button>
          ))}
        </div>
      )}
      {mode === "edit" ? (
        <CommentForm initial={comment.text} label="Edit message" button="Save Message" busy={busy}
          save={(text) => update(() => updateComment(course, postId, comment.id, { text }))}
          cancel={() => setMode(null)} />
      ) : (
        <>
          <p className="pz-comment-text">{comment.text}</p>
          {mode === "reply" ? (
            <CommentForm label="Reply" button="Post Reply" busy={busy}
              save={(text) => update(() => addComment(course, postId, text, comment.id))}
              cancel={() => setMode(null)} />
          ) : <button type="button" className="pz-text-button" disabled={busy} onClick={() => setMode("reply")}>Reply</button>}
        </>
      )}
      <div className={depth < 4 ? "pz-replies" : ""}>
        {byParent.get(comment.id)?.map((reply) => (
          <DiscussionMessage key={reply.id} comment={reply} byParent={byParent}
            postId={postId} update={update} busy={busy} depth={depth + 1} />
        ))}
      </div>
    </article>
  );
}

function Answers({ post, instructor, update, busy }: {
  post: Post; instructor: boolean; update: UpdatePost; busy: boolean;
}) {
  const { board } = useBoard();
  const [edit, setEdit] = useState<string | null>(null);
  const answers = post.answers.filter((answer) => answer.author.instructor === instructor);
  const canAnswer = board.actor.instructor === instructor && !answers.length;
  const course = board.course.id;

  function answerForm(answer?: Answer) {
    return (
      <AnswerForm key={answer?.id ?? "new"} initial={answer?.details}
        label={instructor ? "Instructor answer" : "Student answer"} busy={busy}
        cancel={() => setEdit(null)}
        save={(details) => update(() => saveAnswer(course, post.id, details, answer?.id))} />
    );
  }

  return (
    <section className="pz-panel pz-inset">
      <h3>{instructor ? "Instructor’s Answers" : "Student’s Answers"}</h3>
      {answers.map((answer) => {
        const canEdit = board.actor.instructor || board.actor.id === answer.author.id;
        return (
          <article className="pz-answer" key={answer.id}>
            <div className="pz-section-top">
              <Attribution person={answer.author} date={answer.createdAt} />
              {canEdit && <div className="pz-actions">
                <button className="pz-text-button" type="button" disabled={busy} onClick={() => setEdit(answer.id)}>Edit</button>
                <Actions label="Answer" disabled={busy} edit={() => setEdit(answer.id)} remove={() => {
                  if (window.confirm("Delete this answer?")) void update(() => deleteAnswer(course, post.id, answer.id));
                }} />
              </div>}
            </div>
            {edit === answer.id ? answerForm(answer) : <RichContent details={answer.details} />}
          </article>
        );
      })}
      {!answers.length && edit !== "new" && <p className="pz-empty">No answers yet.</p>}
      {canAnswer && (edit === "new" ? answerForm() :
        <button className="pz-button" type="button" disabled={busy} onClick={() => setEdit("new")}>
          Write {instructor ? "an instructor" : "a student"} answer
        </button>)}
    </section>
  );
}

export default function SelectedPost({ id, back }: { id: string; back: () => void }) {
  const { board, refresh, markRead } = useBoard();
  const course = board.course.id;
  const [post, setPost] = useState<Post>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void openPost(course, id, signal).then((data) => {
      if (!signal.aborted) {
        setPost(data);
        markRead(id);
      }
    }).catch((requestError) => {
      if (!signal.aborted) setError(httpError(requestError));
    });
    return () => controller.abort();
  }, [course, id, markRead]);

  async function update(operation: () => Promise<Post>) {
    setBusy(true);
    setError("");
    try {
      setPost(await operation());
      await refresh();
      return true;
    } catch (requestError) {
      setError(httpError(requestError));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this post, its answers, and its follow-ups?")) return;
    setBusy(true);
    try {
      await deletePost(course, id);
      await refresh();
      back();
    } catch (requestError) {
      setError(httpError(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (!post) return <div className="pz-inset">
    {error ? <p className="pz-error" role="alert">{error}</p> : <p role="status">Loading post…</p>}
    {error && <button className="pz-button" type="button" onClick={back}>Class at a glance</button>}
  </div>;

  if (editing) return <PostEditor post={post} folder="" onCancel={() => setEditing(false)} onSave={async (values) => {
    setPost(await savePost(course, values, id));
    await refresh();
    setEditing(false);
  }} />;

  const names = post.folderIds.map((folder) => board.folders.find((item) => item.id === folder)?.name ?? "Deleted folder");
  return (
    <div className="pz-post-view">
      {error && <p className="pz-error pz-inset" role="alert">{error}</p>}
      <article className="pz-panel pz-inset">
        <div className="pz-section-top">
          <button className="pz-text-button" type="button" onClick={back}>
            <LuArrowLeft aria-hidden="true" /> Class at a glance
          </button>
          {post.canEdit && <div className="pz-actions">
            <button className="pz-text-button" type="button" disabled={busy} onClick={() => setEditing(true)}>Edit</button>
            <Actions label="Post" disabled={busy} edit={() => setEditing(true)} remove={() => { void remove(); }} />
          </div>}
        </div>
        <h2>{post.summary}</h2>
        <Attribution person={post.author} date={post.createdAt} />
        <div className="pz-post-meta">
          <span>{post.type === "question" ? "Question" : "Note"}</span>
          {post.audience === "private" && <span><LuLockKeyhole aria-hidden="true" /> Private</span>}
          <span><LuEye aria-hidden="true" /> {post.views} {post.views === 1 ? "view" : "views"}</span>
          {Array.from(new Set(names)).map((name) => <span className="pz-tag" key={name}>{name}</span>)}
        </div>
        <RichContent details={post.details} />
      </article>
      {post.type === "question" && <>
        <Answers post={post} instructor={false} update={update} busy={busy} />
        <Answers post={post} instructor update={update} busy={busy} />
      </>}
      <Discussion post={post} update={update} busy={busy} />
    </div>
  );
}
