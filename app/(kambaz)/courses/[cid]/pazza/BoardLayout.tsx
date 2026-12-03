"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LuMessagesSquare } from "react-icons/lu";
import { httpError } from "@/app/http";
import { useAccountContext } from "../../../account/AccountContext";
import { getBoard } from "./api";
import type { Board } from "./types";

type BoardState = {
  board: Board;
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  home: string;
};

const BoardContext = createContext<BoardState | null>(null);

export function useBoard() {
  const state = useContext(BoardContext);
  if (!state) throw new Error("Pazza board context is required.");
  return state;
}

export default function BoardLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser } = useAccountContext();

  if (!currentUser) {
    return <p><Link href="/account/signin">Sign in</Link> to open this course’s Pazza board.</p>;
  }

  return <BoardSession key={`${cid}/${currentUser._id}`} cid={cid}>{children}</BoardSession>;
}

function BoardSession({ cid, children }: { cid: string; children: ReactNode }) {
  const [board, setBoard] = useState<Board>();
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const pathname = usePathname();
  const home = `/courses/${encodeURIComponent(cid)}/pazza`;
  const manage = pathname.startsWith(`${home}/manage`);

  const refresh = useCallback(() => {
    pending.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;

    return getBoard(cid, signal).then((data) => {
      if (!signal.aborted) {
        setBoard(data);
        setError("");
      }
    }).catch((requestError) => {
      if (!signal.aborted) setError(httpError(requestError));
    });
  }, [cid]);

  useEffect(() => {
    void refresh();
    return () => pending.current?.abort();
  }, [refresh]);

  const markRead = useCallback((id: string) => {
    setBoard((current) => {
      if (!current?.posts.some((post) => post.id === id && post.unread)) return current;
      return {
        ...current,
        posts: current.posts.map((post) => post.id === id ? { ...post, unread: false } : post),
        counts: { ...current.counts, unread: current.counts.unread - 1 },
      };
    });
  }, []);

  return (
    <section className="pz" aria-label="Pazza">
      <header className="pz-header">
        <div className="pz-brand"><LuMessagesSquare aria-hidden="true" /> Pazza</div>
        {board && <span className="pz-course">{board.course.name}</span>}
        <nav aria-label="Pazza navigation">
          <Link href={home} aria-current={!manage ? "page" : undefined}>Q&amp;A</Link>
          {board?.actor.instructor && (
            <Link href={`${home}/manage`} aria-current={manage ? "page" : undefined}>Manage Class</Link>
          )}
        </nav>
        {board && <div className="pz-account"><strong>{board.actor.name}</strong>
          <small>{board.actor.instructor ? "Instructor" : "Student"}</small></div>}
      </header>
      {error && <div className="pz-error pz-inset" role="alert">
        {error} <button className="pz-button" type="button" onClick={() => void refresh()}>Retry</button>
      </div>}
      {board ? (
        <BoardContext.Provider value={{ board, refresh, markRead, home }}>
          {children}
        </BoardContext.Provider>
      ) : !error && <p className="pz-inset" role="status">Loading Pazza…</p>}
    </section>
  );
}
