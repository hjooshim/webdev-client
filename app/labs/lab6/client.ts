import axios from "axios";

const api = axios.create({ baseURL: "/api/lab6", timeout: 30_000 });
const todoPath = (id: string) => `/todos/${encodeURIComponent(id)}`;

export type Todo = {
  _id: string;
  title: string;
  description: string;
  completed: boolean;
};

export type ConnectionStatus = { mongo: boolean; configured: boolean; note: string };

export async function readConnection() {
  return (await api.get<ConnectionStatus>("/status")).data;
}

export async function findTodos(completed?: boolean, signal?: AbortSignal) {
  return (await api.get<Todo[]>("/todos", { params: { completed }, signal })).data;
}

export async function createTodo(fields: Omit<Todo, "_id">) {
  return (await api.post<Todo>("/todos", fields)).data;
}

export async function updateTodo(id: string, changes: Partial<Omit<Todo, "_id">>) {
  return (await api.put<Todo>(todoPath(id), changes)).data;
}

export async function deleteTodo(id: string) {
  await api.delete(todoPath(id));
}
