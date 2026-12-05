"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useBoard } from "../BoardLayout";

export default function ManageLayout({ children }: { children: ReactNode }) {
  const { board, home } = useBoard();
  const pathname = usePathname();
  if (!board.actor.instructor) {
    return (
      <div className="pz-inset">
        <h2>Instructor access required</h2>
        <p>Only instructors can manage this course’s folders.</p>
        <Link href={home}>Back to Q&amp;A</Link>
      </div>
    );
  }
  return (
    <>
      <nav className="pz-manage-tabs" aria-label="Manage Class tabs">
        <Link href={`${home}/manage/folders`}
          aria-current={pathname.endsWith("/manage/folders") ? "page" : undefined}>Manage Folders</Link>
      </nav>
      {children}
    </>
  );
}
