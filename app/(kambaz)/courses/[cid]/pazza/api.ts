import axios from "axios";
import type { Board, Folder, Post, PostInput } from "./types";

const api = axios.create({ baseURL: "/kambaz-api", timeout: 30_000 });
const path = (course: string) => `/courses/${encodeURIComponent(course)}/pazza`;
const postPath = (course: string, post: string) =>
  `${path(course)}/posts/${encodeURIComponent(post)}`;

export async function getBoard(course: string, signal?: AbortSignal) {
  return (await api.get<Board>(path(course), { signal })).data;
}

export async function openPost(course: string, post: string, signal: AbortSignal) {
  return (await api.post<Post>(`${postPath(course, post)}/read`, undefined, { signal })).data;
}

export async function savePost(course: string, data: PostInput, post?: string) {
  const response = post
    ? await api.patch<Post>(postPath(course, post), data)
    : await api.post<Post>(`${path(course)}/posts`, data);
  return response.data;
}

export async function deletePost(course: string, post: string) {
  await api.delete(postPath(course, post));
}

export async function saveAnswer(course: string, post: string, details: string, answer?: string) {
  const url = `${postPath(course, post)}/answers`;
  const response = answer
    ? await api.patch<Post>(`${url}/${encodeURIComponent(answer)}`, { details })
    : await api.post<Post>(url, { details });
  return response.data;
}

export async function deleteAnswer(course: string, post: string, answer: string) {
  return (await api.delete<Post>(`${postPath(course, post)}/answers/${encodeURIComponent(answer)}`)).data;
}

export async function addComment(course: string, post: string, text: string, parentId?: string) {
  return (await api.post<Post>(`${postPath(course, post)}/comments`, { text, parentId })).data;
}

export async function updateComment(
  course: string, post: string, id: string, data: { text: string } | { resolved: boolean },
) {
  return (await api.patch<Post>(`${postPath(course, post)}/comments/${encodeURIComponent(id)}`, data)).data;
}

export async function deleteComment(course: string, post: string, id: string) {
  return (await api.delete<Post>(`${postPath(course, post)}/comments/${encodeURIComponent(id)}`)).data;
}

export async function saveFolder(course: string, name: string, folder?: string) {
  const url = `${path(course)}/folders`;
  const response = folder
    ? await api.patch<Folder>(`${url}/${encodeURIComponent(folder)}`, { name })
    : await api.post<Folder>(url, { name });
  return response.data;
}

export async function deleteFolders(course: string, ids: string[]) {
  await api.delete(`${path(course)}/folders`, { data: { ids } });
}
