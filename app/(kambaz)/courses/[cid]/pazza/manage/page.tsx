import { redirect } from "next/navigation";

export default async function ManageClassPage({ params }: PageProps<"/courses/[cid]/pazza/manage">) {
  const { cid } = await params;
  redirect(`/courses/${encodeURIComponent(cid)}/pazza/manage/folders`);
}
