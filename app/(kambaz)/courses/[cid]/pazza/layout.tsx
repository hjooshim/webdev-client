import type { Metadata } from "next";
import type { ReactNode } from "react";
import BoardLayout from "./BoardLayout";
import "./pazza.css";

export const metadata: Metadata = { title: "Pazza · Kambaz" };

export default function Layout({ children }: { children: ReactNode }) {
  return <BoardLayout>{children}</BoardLayout>;
}
