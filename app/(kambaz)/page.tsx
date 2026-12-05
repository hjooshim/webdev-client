import Link from "next/link";
import { LuArrowRight, LuFolderOpen, LuUsers } from "react-icons/lu";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kambaz Pazza · Final Project",
  description: "A course discussion board by Shim, Hyunjoo for CS 5610-02.",
};

export default function Kambaz() {
  return (
    <main className="mx-auto max-w-5xl px-3 py-5 text-slate-900 md:px-7 md:py-12">
      <section className="rounded-[1.4rem] bg-[#192b47] px-6 py-9 text-white md:px-12 md:py-14">
        <h1 className="my-0 text-5xl leading-none font-bold tracking-tight md:text-7xl">Kambaz Pazza</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-200">
          Ask questions, share course notes, and work through follow-ups with classmates and instructors.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/account/signin" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 font-semibold text-slate-900 no-underline">
            Sign in <LuArrowRight aria-hidden="true" />
          </Link>
          <Link href="/dashboard" className="font-semibold text-white">Open dashboard</Link>
        </div>
      </section>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 px-5 py-4">
          <h2 className="m-0 flex items-center gap-2 text-base font-bold"><LuFolderOpen aria-hidden="true" /> Find your course board</h2>
          <p className="my-2 text-sm text-slate-700">From Dashboard, open an enrolled course and select Pazza in its course navigation.</p>
        </section>
        <section className="rounded-xl border border-slate-200 px-5 py-4">
          <h2 className="m-0 flex items-center gap-2 text-base font-bold"><LuUsers aria-hidden="true" /> Final project</h2>
          <p className="my-2 text-sm text-slate-700">Shim, Hyunjoo · CS 5610-02 · Fall 2026</p>
          <div className="flex flex-wrap gap-x-4 text-sm">
            <a href="https://github.com/hjooshim/webdev-client/tree/hyunjoo-final-project" className="text-blue-800">Client repository</a>
            <a href="https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project" className="text-blue-800">API repository</a>
          </div>
        </section>
      </div>
    </main>
  );
}
