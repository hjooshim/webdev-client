# Kambaz Pazza

Pazza is the course discussion board for Kambaz. Students and instructors can post questions and notes, answer questions, and resolve follow-up discussions. Each course has its own posts, folders, and roster.

**Hyunjoo Shim · CS 5610-02 · Fall 2026**

[Course requirements](https://kambaz.dev/2026/fall/webdev/project/pazza) · [Express API source](https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project)

## Try Pazza

1. Sign in, open **Web Development Studio** from **Dashboard**, then choose **Pazza**.
2. Use **All folders**, an individual folder, or **Search posts** to find a discussion. Choose **New Post** to publish a rich-text question or note to the class or to selected people.
3. Open a question to view student and instructor answers. Use **Follow-up discussion** to start a conversation, reply to any message, or mark a thread resolved.
4. Sign in as the instructor to open **Manage Class → Manage Folders**. Demonstrate adding, renaming, and deleting folders. **Design Studio** gives you a second board to check course isolation.

The demo environment uses fictional accounts with the shared password `PazzaDemo2026!`.

| Username | Role |
| --- | --- |
| `pazza.student` | Alex Rivera, student |
| `pazza.instructor` | Morgan Reed, instructor |
| `pazza.peer` | Sam Chen, a second student |

## Run locally

Use Node.js 22 or later, npm, and MongoDB. Check out `hyunjoo-final-project` in both repositories.

**Server** · copy `.env.example` to `.env`. Point `DATABASE_CONNECTION_STRING` at a local demo database such as `mongodb://127.0.0.1:27017/pazza_demo`. Set `PAZZA_DEMO=true` to load the demo accounts and courses on first startup.

```sh
npm ci
npm run dev
```

**Client** · run the same commands in this repository and open [localhost:3000](http://localhost:3000). The development client defaults to an API at `http://localhost:4000`.

## Design and verification

- **Next.js and React** render a Q&A board inside the existing course shell. Tiptap handles rich-text editing. Zustand remembers the folder and sidebar preferences for each account and course.
- **Express** uses the existing Kambaz session to check enrollment, audience, and editing permissions. The Next.js rewrite keeps browser requests and cookies on the client origin. The API sanitizes rich text before storing it.
- **MongoDB** stores folders by course and discussions by post. Posts store distinct viewer IDs, answers, and replies. A reply references its parent message. Folder IDs stay stable when names change. Posts remain accessible in **All folders** when their folders are deleted.

Run `npm run lint` and `npm run build` in the client. Run `npm run typecheck` and `npm test` in the API repository. The API tests use temporary MongoDB databases and accept a custom host via `TEST_DATABASE_CONNECTION_STRING`.

For deployment configuration, see the [API README](https://github.com/hjooshim/webdev-server/tree/hyunjoo-final-project#deploy-pazza).
