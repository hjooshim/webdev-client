"use client";

import { useState } from "react";
import { HTTP_SERVER } from "@/app/http";
import { useRequest } from "@/app/useRequest";
import { readConnection, type ConnectionStatus } from "./client";

export default function Connection() {
  const [status, setStatus] = useState<ConnectionStatus>();
  const { run, pending, error } = useRequest();

  return (
    <div className="space-y-2">
      <p>Check whether the Express server is connected to MongoDB through Mongoose.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!HTTP_SERVER || pending}
          onClick={() => void run(async () => {
            setStatus(undefined);
            setStatus(await readConnection());
          })}
          className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50"
        >
          Read connection status
        </button>
        {HTTP_SERVER && (
          <a className="text-blue-700 underline" href={`${HTTP_SERVER}/lab6/status`}>
            Status API
          </a>
        )}
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {status && (
        <div className="rounded bg-neutral-100 p-3" role="status">
          <strong>{status.mongo ? "Connected" : "Disconnected"}</strong>
          <p>{status.note}</p>
        </div>
      )}
    </div>
  );
}
