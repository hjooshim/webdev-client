import { redirect } from "next/navigation";

export default async function LegacyPiazzaPage({ params }: PageProps<"/courses/[cid]/piazza">) {
  const { cid } = await params;
  redirect(`/courses/${encodeURIComponent(cid)}/pazza`);
}
