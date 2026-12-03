import { Suspense } from "react";
import BoardView from "./BoardView";

export default function PazzaPage() {
  return (
    <Suspense fallback={<p className="pz-inset" role="status">Loading discussions…</p>}>
      <BoardView />
    </Suspense>
  );
}
