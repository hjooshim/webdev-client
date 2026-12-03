import { HTTP_SERVER } from "@/app/http";
import UsersDirectory from "@/app/(kambaz)/account/users/UsersDirectory";
import Connection from "./Connection";
import Todos from "./Todos";

const exercise = "space-y-3 rounded border border-neutral-300 p-4";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="space-y-4">
      <h2 className="text-2xl font-semibold">Lab 6 · MongoDB</h2>
      {!HTTP_SERVER && <p role="status">Set NEXT_PUBLIC_HTTP_SERVER to enable the MongoDB exercises.</p>}
      <section className={exercise}>
        <h3 className="text-lg font-semibold">MongoDB connection</h3>
        <Connection />
      </section>
      <section className={exercise}>
        <h3 className="text-lg font-semibold">Lab 6 todos (Mongoose CRUD)</h3>
        <Todos />
      </section>
      <section className={exercise}>
        <h3 className="text-lg font-semibold">Users</h3>
        {HTTP_SERVER && (
          <>
            <a className="text-blue-700 underline" href={`${HTTP_SERVER}/api/users`}>Users API</a>
            <UsersDirectory />
          </>
        )}
      </section>
    </div>
  );
}
