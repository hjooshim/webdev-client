"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HTTP_SERVER, httpError } from "@/app/http";
import { useRequest } from "@/app/useRequest";
import { createTodo, deleteTodo, findTodos, updateTodo, type Todo } from "./client";

const blankTodo = { title: "", description: "", completed: false };
const input = "min-w-0 rounded border border-neutral-400 px-2 py-1";
const button = "rounded border border-neutral-400 px-3 py-1.5 disabled:opacity-50";

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>();
  const [loadError, setLoadError] = useState("");
  const [completedOnly, setCompletedOnly] = useState(false);
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState(blankTodo);
  const { run, pending, error } = useRequest();
  const loading = Boolean(HTTP_SERVER && !todos && !loadError);

  useEffect(() => {
    if (!HTTP_SERVER) return;
    const controller = new AbortController();
    findTodos(undefined, controller.signal)
      .then((rows) => { if (!controller.signal.aborted) setTodos(rows); })
      .catch((requestError) => {
        if (!controller.signal.aborted) setLoadError(httpError(requestError));
      });
    return () => controller.abort();
  }, []);

  function reset() {
    setEditing(undefined);
    setDraft(blankTodo);
  }

  function changeFilter(next: boolean) {
    void run(async () => {
      const rows = await findTodos(next || undefined);
      setCompletedOnly(next);
      setTodos(rows);
      setLoadError("");
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    void run(async () => {
      const todo = editing ? await updateTodo(editing, draft) : await createTodo(draft);
      setTodos((rows) => {
        const current = rows ?? [];
        if (completedOnly && !todo.completed) return current.filter((row) => row._id !== todo._id);
        return editing
          ? current.map((row) => row._id === todo._id ? todo : row)
          : [...current, todo];
      });
      reset();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} disabled={!HTTP_SERVER || loading || pending} aria-pressed={!completedOnly} onClick={() => changeFilter(false)}>
          Find all
        </button>
        <button type="button" className={button} disabled={!HTTP_SERVER || loading || pending} aria-pressed={completedOnly} onClick={() => changeFilter(true)}>
          Find completed
        </button>
        {HTTP_SERVER && (
          <a className="text-blue-700 underline" href={`${HTTP_SERVER}/lab6/todos`}>Todos API</a>
        )}
      </div>
      <form onSubmit={save}>
        <fieldset disabled={!todos || pending} className="flex min-w-0 flex-wrap items-end gap-2">
          <label className="grid min-w-0 gap-1">
            Title
            <input required className={input} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          </label>
          <label className="grid min-w-0 gap-1">
            Description
            <input className={input} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </label>
          <label className="py-1.5">
            <input className="me-1" type="checkbox" checked={draft.completed} onChange={(event) => setDraft({ ...draft, completed: event.target.checked })} />
            Completed
          </label>
          <button type="submit" className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50">
            {editing ? "Save todo" : "Create todo"}
          </button>
          {editing && <button type="button" className={button} onClick={reset}>Cancel</button>}
        </fieldset>
      </form>
      {(loadError || error) && <p role="alert" className="text-red-700">{error || loadError}</p>}
      {loading && <p role="status">Loading todos…</p>}
      {todos?.length === 0 && <p>{completedOnly ? "No completed todos." : "No todos yet."}</p>}
      <ul className="space-y-2">
        {todos?.map((todo) => (
          <li key={todo._id} className="flex flex-wrap items-center gap-3 border-b pb-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                aria-label={`Mark ${todo.title} ${todo.completed ? "incomplete" : "complete"}`}
                checked={todo.completed}
                disabled={pending || editing === todo._id}
                onChange={(event) => {
                  const completed = event.target.checked;
                  void run(async () => {
                    const updated = await updateTodo(todo._id, { completed });
                    setTodos((rows) => completedOnly && !completed
                      ? rows?.filter((row) => row._id !== todo._id)
                      : rows?.map((row) => row._id === todo._id ? updated : row));
                  });
                }}
              />
              <span className={todo.completed ? "line-through" : undefined}>{todo.title}</span>
            </label>
            {todo.description && <span className="text-neutral-600">{todo.description}</span>}
            <button type="button" className={button} disabled={pending} aria-label={`Edit ${todo.title}`} onClick={() => {
              setEditing(todo._id);
              setDraft({ title: todo.title, description: todo.description, completed: todo.completed });
            }}>
              Edit
            </button>
            <button type="button" className={button} disabled={pending} aria-label={`Delete ${todo.title}`} onClick={() => void run(async () => {
              await deleteTodo(todo._id);
              setTodos((rows) => rows?.filter((row) => row._id !== todo._id));
              if (editing === todo._id) reset();
            })}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
