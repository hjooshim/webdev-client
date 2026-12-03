"use client";

import Link from "next/link";
import { useAccountContext } from "../AccountContext";
import UsersDirectory from "./UsersDirectory";

export default function AccountUsers() {
  const { currentUser, setCurrentUser } = useAccountContext();

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Users</h2>
        <p>Sign in as an administrator to manage users.</p>
        <Link href="/account" className="text-red-700 underline">Go to account</Link>
      </div>
    );
  }

  return (
    <div id="wd-account-users" className="space-y-4">
      <h2 className="text-xl font-semibold">Users</h2>
      <UsersDirectory admin={currentUser} onUpdate={setCurrentUser} />
    </div>
  );
}
