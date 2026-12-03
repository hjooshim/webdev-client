import type { PostSummary } from "./types";

export const formatTime = (value: string) => new Intl.DateTimeFormat(undefined, {
  hour: "numeric", minute: "2-digit",
}).format(new Date(value));

export const formatTimestamp = (value: string) => new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium", timeStyle: "short",
}).format(new Date(value));

const shortDate = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;
const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

const startOfWeek = (date: Date) => addDays(date, -((date.getDay() + 6) % 7));

export function groupByDate(posts: PostSummary[], now = new Date()) {
  const today = dayStart(now);
  const yesterday = addDays(today, -1);
  const previousWeek = addDays(startOfWeek(today), -7);
  const groups = new Map<string, { label: string; posts: PostSummary[] }>();

  for (const post of posts) {
    const day = dayStart(new Date(post.createdAt));
    const monday = startOfWeek(day);
    const category = day.getTime() >= today.getTime() ? "Today"
      : day.getTime() === yesterday.getTime() ? "Yesterday"
      : monday.getTime() === previousWeek.getTime() ? "Last Week"
      : `${shortDate(monday)} – ${shortDate(addDays(monday, 6))}`;
    const key = ["Today", "Yesterday", "Last Week"].includes(category) ? category : monday.toISOString();
    if (!groups.has(key)) groups.set(key, { label: category, posts: [] });
    groups.get(key)?.posts.push(post);
  }

  return Array.from(groups.entries());
}
