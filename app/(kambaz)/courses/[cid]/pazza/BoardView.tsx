"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  LuBookOpen, LuCheckCheck, LuChevronLeft, LuChevronRight, LuCircleHelp, LuGraduationCap,
  LuLockKeyhole, LuMessageSquare, LuPlus, LuSearch, LuUsers,
} from "react-icons/lu";
import { savePost } from "./api";
import { useBoard } from "./BoardLayout";
import { formatTime, formatTimestamp, groupByDate } from "./dates";
import PostEditor from "./PostEditor";
import SelectedPost from "./SelectedPost";
import { defaultPreferences, usePreferences } from "./preferences";
import type { Board, PostInput, PostSummary } from "./types";

const metrics = [
  { key: "unread", label: "Unread posts", Icon: LuBookOpen },
  { key: "unanswered", label: "Unanswered questions", Icon: LuCircleHelp },
  { key: "total", label: "Total posts", Icon: LuMessageSquare },
  { key: "instructorResponses", label: "Instructor responses", Icon: LuGraduationCap },
  { key: "studentResponses", label: "Student responses", Icon: LuCheckCheck },
  { key: "students", label: "Students enrolled", Icon: LuUsers },
] as const;

function ClassAtAGlance({ counts }: { counts: Board["counts"] }) {
  return (
    <section className="pz-glance pz-inset">
      <h2>Class at a glance</h2>
      <dl>
        {metrics.map(({ key, label, Icon }) => (
          <div key={key}>
            <Icon aria-hidden="true" />
            <dt>{label}</dt>
            <dd>{counts[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Sidebar({
  posts, selected, query, setQuery, select, compose,
}: {
  posts: PostSummary[];
  selected: string;
  query: string;
  setQuery: (value: string) => void;
  select: (id: string) => void;
  compose: () => void;
}) {
  return (
    <aside className="pz-sidebar" id="pz-post-list" aria-label="Posts">
      <div className="pz-list-controls">
        <button type="button" className="pz-button pz-primary pz-new" onClick={compose}>
          <LuPlus aria-hidden="true" /> New Post
        </button>
        <label className="pz-search">
          <LuSearch aria-hidden="true" />
          <input type="search" aria-label="Search posts" placeholder="Search posts…" value={query}
            onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <div className="pz-post-groups">
        {!posts.length && <p className="pz-empty pz-inset">No posts match this view.</p>}
        {groupByDate(posts).map(([key, group]) => (
          <details className="pz-group" key={key} open>
            <summary>{group.label} <span>{group.posts.length}</span></summary>
            <ul>
              {group.posts.map((post) => (
                <li key={post.id}>
                  <button className="pz-list-post" type="button"
                    aria-current={selected === post.id ? "true" : undefined} onClick={() => select(post.id)}>
                    <span className="pz-row-title">
                      <strong>{post.summary}</strong>
                      {post.unread && <span className="pz-dot" aria-label="Unread" role="img" />}
                    </span>
                    <span className="pz-row-meta">
                      {post.audience === "private" && <LuLockKeyhole aria-label="Private" />}
                      {post.author.instructor ? "Instructor" : "Student"}
                      <span>·</span> {post.type === "question" ? "Question" : "Note"}
                      <time dateTime={post.createdAt} title={formatTimestamp(post.createdAt)}>{formatTime(post.createdAt)}</time>
                    </span>
                    <span className="pz-preview">{post.preview}</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </aside>
  );
}

export default function BoardView() {
  const { board, refresh, home } = useBoard();
  const params = useSearchParams();
  const selection = params.get("post") ?? "";
  const [query, setQuery] = useState("");
  const [composing, setComposing] = useState(false);
  const [listVersion, setListVersion] = useState(0);
  const key = `${board.actor.id}/${board.course.id}`;
  const { folder: rawFolder, collapsed } = usePreferences((state) => state.byCourse[key] ?? defaultPreferences);
  const update = usePreferences((state) => state.update);
  const folder = board.folders.some((item) => item.id === rawFolder) ? rawFolder : "";
  const search = query.trim().toLowerCase();
  const posts = board.posts.filter((post) =>
    (!folder || post.folderIds.includes(folder)) &&
    (!search || [post.summary, post.preview, post.author.name].some((value) => value.toLowerCase().includes(search))),
  );

  function select(id: string, replace = false) {
    if ((!id && selection) || (id && id !== selection)) {
      const url = id ? `${home}?post=${encodeURIComponent(id)}` : home;
      if (replace) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    }
    setComposing(false);
  }

  async function publish(input: PostInput) {
    const next = await savePost(board.course.id, input);
    if (folder && !next.folderIds.includes(folder)) update(key, { folder: "" });
    setQuery("");
    await refresh();
    setListVersion((version) => version + 1);
    select(next.id, true);
  }

  return (
    <>
      <div className="pz-filters" aria-label="Folder filters">
        <button type="button" aria-controls="pz-post-list" aria-expanded={!collapsed}
          aria-label={collapsed ? "Show post list" : "Hide post list"}
          onClick={() => update(key, { collapsed: !collapsed })}>
          {collapsed ? <LuChevronRight aria-hidden="true" /> : <LuChevronLeft aria-hidden="true" />}
        </button>
        <div className="pz-filter-items" role="group" aria-label="Folders">
          <button type="button" aria-pressed={!folder} onClick={() => update(key, { folder: "" })}>All folders</button>
          {board.folders.map(({ id, name }) => (
            <button type="button" key={id} aria-pressed={folder === id} onClick={() => {
              update(key, { folder: folder === id ? "" : id });
            }}>{name}</button>
          ))}
        </div>
      </div>
      <div className={`pz-body${collapsed ? " pz-sidebar-hidden" : ""}`}>
        {!collapsed && <Sidebar key={listVersion} posts={posts} selected={composing ? "" : selection}
          query={query} setQuery={setQuery} select={select} compose={() => {
            select("");
            setComposing(true);
          }} />}
        <div className="pz-reader">
          {composing ? <PostEditor folder={folder} onSave={publish} onCancel={() => setComposing(false)} />
            : selection ? <SelectedPost key={selection} id={selection} back={() => select("", true)} />
            : <ClassAtAGlance counts={board.counts} />}
        </div>
      </div>
    </>
  );
}
