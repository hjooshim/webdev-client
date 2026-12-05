import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const origin = process.env.A6_BASE_URL ?? "http://localhost:3000";
const name = `a6-smoke-${randomUUID()}`;
const password = randomUUID();
const pathId = encodeURIComponent;
const created = [];
let cookie;

async function request(path, { method = "GET", body, status = 200, anonymous = false } = {}) {
  const headers = new Headers();
  if (cookie && !anonymous) headers.set("cookie", cookie);
  if (body !== undefined) headers.set("content-type", "application/json");
  const response = await fetch(new URL(path, origin), {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000)
  });
  assert.equal(response.status, status, `${method} ${path}: ${await response.clone().text()}`);
  const responseCookie = response.headers.getSetCookie()[0];
  if (responseCookie) cookie = responseCookie.split(";")[0];
  return status === 204 ? undefined : response.json();
}

try {
  const labs = await fetch(new URL("/labs/lab6", origin), { signal: AbortSignal.timeout(30_000) });
  assert.equal(labs.status, 200);
  const markup = await labs.text();
  for (const heading of ["MongoDB connection", "Lab 6 todos (Mongoose CRUD)", "Users"]) {
    assert.ok(markup.includes(heading), `Missing Lab 6 section: ${heading}`);
  }

  const status = await request("/api/lab6/status");
  assert.equal(status.mongo, true);
  assert.equal(status.configured, true);

  const todo = await request("/api/lab6/todos", { method: "POST", body: { title: name }, status: 201 });
  const todoPath = `/api/lab6/todos/${pathId(todo._id)}`;
  created.push(todoPath);
  await request(todoPath, { method: "PUT", body: { completed: true } });
  assert.ok((await request("/api/lab6/todos?completed=true")).some((row) => row._id === todo._id));

  const api = "/kambaz-api";
  const signup = await request(`${api}/users/register`, { method: "POST", status: 201, body: {
    username: name, password, firstName: "A6 smoke", lastName: "Check",
  }});
  const userPath = `${api}/users/${pathId(signup._id)}`;
  created.push(userPath);
  assert.equal((await request(`${api}/users/profile`))._id, signup._id);
  await request(`${api}/users/register`, { method: "POST", status: 409, body: { username: name, password } });
  await request(`${api}/users/signin`, { method: "POST", body: { username: name, password } });
  assert.equal((await request(userPath, { method: "PUT", body: { firstName: "Mongo test", role: "ADMIN" } })).role, "STUDENT");
  const filtered = await request(`${api}/users?name=Mongo%20test&role=STUDENT`, { anonymous: true });
  assert.ok(filtered.some((row) => row._id === signup._id));
  assert.equal((await request(userPath, { anonymous: true })).passwordHash, undefined);

  const courses = await request(`${api}/courses`);
  assert.ok(courses.length >= 3);
  const seedCourse = `${api}/courses/${pathId(courses[0]._id)}`;
  const otherCourse = `${api}/courses/${pathId(courses[1]._id)}`;
  assert.ok((await request(`${seedCourse}/modules`)).every((row) => row.course === courses[0]._id));

  const enrollment = `${userPath}/courses/${pathId(courses[0]._id)}`;
  await request(enrollment, { method: "POST" });
  created.push(enrollment);
  assert.ok((await request(`${seedCourse}/users`)).some((row) => row._id === signup._id));
  await request(enrollment, { method: "DELETE", status: 204 });
  created.pop();
  assert.ok(!(await request(`${seedCourse}/users`)).some((row) => row._id === signup._id));

  const course = await request(`${api}/courses`, { method: "POST", body: { name }, status: 201 });
  const coursePath = `${api}/courses/${pathId(course._id)}`;
  created.push(coursePath);
  await request(coursePath, { method: "PUT", body: { name: `${name}-updated` } });
  assert.equal((await request(coursePath)).name, `${name}-updated`);

  const createdModule = await request(`${seedCourse}/modules`, { method: "POST", body: { name }, status: 201 });
  const modulePath = `${api}/modules/${pathId(createdModule._id)}`;
  created.push(modulePath);
  await request(modulePath, { method: "PUT", body: { name: `${name}-module` } });
  assert.ok((await request(`${seedCourse}/modules`)).some((row) => row._id === createdModule._id && row.name === `${name}-module`));
  assert.ok(!(await request(`${otherCourse}/modules`)).some((row) => row._id === createdModule._id));

  const assignment = await request(`${seedCourse}/assignments`, { method: "POST", body: { title: name }, status: 201 });
  const assignmentPath = `${api}/assignments/${pathId(assignment._id)}`;
  created.push(assignmentPath);
  await request(assignmentPath, { method: "PUT", body: { points: 72 } });
  assert.ok((await request(`${seedCourse}/assignments`)).some((row) => row._id === assignment._id && row.points === 72));
  console.log("Mongo connection, todos, session cookie, account, user query filters, courses, enrollment, modules, and assignment smoke checks passed.");
} finally {
  const cleanupFailures = [];
  for (const path of created.reverse()) {
    try {
      await request(path, { method: "DELETE", status: 204 });
    } catch (error) {
      cleanupFailures.push(error);
    }
  }
  if (cleanupFailures.length) {
    throw new AggregateError(cleanupFailures, "Could not remove all temporary records.");
  }
  if (created.length) console.log(`Cleaned up ${created.length} temporary records.`);
}
