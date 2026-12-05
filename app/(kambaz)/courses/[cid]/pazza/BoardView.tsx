"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FaCaretLeft, FaCaretRight } from "react-icons/fa6";
import {
  LuBookOpen, LuCheckCheck, LuCircleHelp, LuGraduationCap,
  LuLockKeyhole, LuMessageSquare, LuPlus, LuSearch, LuUsers,
} from "react-icons/lu";
import { savePost } from "./api";
import { useBoard } from "./BoardLayout";
import { formatTime, formatTimestamp, groupByDate } from "./dates";
import PostEditor from "./PostEditor";
import SelectedPost from "./SelectedPost";
import { defaultPreferences, usePreferences } from "./preferences";
import type { Board, PostInput, PostSummary } from "./types";

const noClosedGroups: string[] = [];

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
  posts, selected, query, setQuery, select, compose, closedGroups, toggleGroup,
}: {
  posts: PostSummary[];
  selected: string;
  query: string;
  setQuery: (value: string) => void;
  select: (id: string) => void;
  compose: () => void;
  closedGroups: string[];
  toggleGroup: (key: string) => void;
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
          <details className="pz-group" key={key} open={!closedGroups.includes(key)}>
            <summary onClick={(event) => {
              event.preventDefault();
              toggleGroup(key);
            }}>{group.label} <span>{group.posts.length}</span></summary>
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
  const [query, setQuery] = useState("");
  const [composing, setComposing] = useState(false);
  const key = `${board.actor.id}/${board.course.id}`;
  const { folder: rawFolder, collapsed, postId = "", closedGroups = noClosedGroups } =
    usePreferences((state) => state.byCourse[key] ?? defaultPreferences);
  const update = usePreferences((state) => state.update);
  const savedPost = board.posts.some((post) => post.id === postId) ? postId : "";
  const selection = params.get("post") ?? savedPost;
  const folder = board.folders.some((item) => item.id === rawFolder) ? rawFolder : "";
  const search = query.trim().toLowerCase();
  const posts = board.posts.filter((post) =>
    (!folder || post.folderIds.includes(folder)) &&
    (!search || [post.summary, post.preview, post.author.name].some((value) => value.toLowerCase().includes(search))),
  );

  function select(id: string) {
    update(key, { postId: id });
    if (params.get("post") !== (id || null)) {
      const url = id ? `${home}?post=${encodeURIComponent(id)}` : home;
      window.history.replaceState(null, "", url);
    }
    setComposing(false);
  }

  async function publish(input: PostInput) {
    const next = await savePost(board.course.id, input);
    await refresh();
    update(key, {
      folder: next.folderIds.includes(folder) ? folder : "",
      collapsed: false,
      closedGroups: closedGroups.filter((group) => group !== "Today"),
    });
    setQuery("");
    select(next.id);
  }

  return (
    <>
      <div className="pz-filters" aria-label="Folder filters">
        <button type="button" aria-controls="pz-post-list" aria-expanded={!collapsed}
          aria-label={collapsed ? "Show post list" : "Hide post list"}
          onClick={() => update(key, { collapsed: !collapsed })}>
          {collapsed ? <FaCaretRight aria-hidden="true" /> : <FaCaretLeft aria-hidden="true" />}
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
        {!collapsed && <Sidebar posts={posts} selected={composing ? "" : selection}
          closedGroups={closedGroups} toggleGroup={(group) => update(key, {
            closedGroups: closedGroups.includes(group)
              ? closedGroups.filter((item) => item !== group)
              : [...closedGroups, group],
          })}
          query={query} setQuery={setQuery} select={select} compose={() => {
            select("");
            setComposing(true);
          }} />}
        <div className="pz-reader">
          {composing ? <PostEditor folder={folder} onSave={publish} onCancel={() => setComposing(false)} />
            : selection ? <SelectedPost key={selection} id={selection} back={() => select("")} />
            : <ClassAtAGlance counts={board.counts} />}
        </div>
      </div>
    </>
  );
}
