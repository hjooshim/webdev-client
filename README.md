# Kambaz Pazza

Shim, Hyunjoo · CS 5610-02 · Fall 2026

A discussion board for Kambaz courses.

[Vercel preview](https://webdev-client-git-hyunjoo-final-project-web-dev-5610.vercel.app/) · [API repository](https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project) · [Grading checklist](https://kambaz.dev/2026/fall/webdev/project/pazza/checklist)

## Run locally

- Use Node.js 22 or later and check out `hyunjoo-final-project` in both repos.
- [Start MongoDB and the API](https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project#run-locally).
- In the client repo, run `npm ci`, then `npm run dev`.
- Open [localhost:3000](http://localhost:3000). The client uses port 4000 for the local API.

## Try Pazza

- Sign in with any demo account below. The shared password is `PazzaDemo2026!`.
  - `pazza.student` and `pazza.peer` are students.
  - `pazza.instructor` is the instructor.
- Open **Dashboard → Web Development Studio → Pazza**.
- Filter by folder or search. Use **New Post** to send a rich-text question or note to the class or to selected people.
- Open a question to answer it. Use **Follow-up discussion** to reply or mark a thread resolved.
- As the instructor, open **Manage Class → Manage Folders** to add, rename, or delete a folder.
- As `pazza.student` or `pazza.instructor`, open **Design Studio → Pazza** to see a separate board.

## Design

- Next.js, React, Tailwind, and Zustand power the board. Tiptap handles rich text.
- Express checks enrollment and who can read or edit each post. MongoDB stores discussions and folders by course.
- Folder IDs stay the same when a folder is renamed, so posts keep their folder links.

## Deploy and check

- Run `npm run lint` and `npm run build`.
- Follow the [API deployment steps](https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project#deploy).
- Sign in on the preview and open Pazza to check the deployed API.
