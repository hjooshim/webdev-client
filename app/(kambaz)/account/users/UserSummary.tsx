import type { User } from "../../store/types";

export default function UserSummary({ user }: { user: User }) {
  const fields = [
    ["Name", [user.firstName, user.lastName].filter(Boolean).join(" ")],
    ["Username", user.username],
    ["Role", user.role],
    ["Email", user.email],
    ["Login ID", user.loginId],
    ["Section", user.section],
    ["Total activity", user.totalActivity],
  ];
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1">
      {fields.filter(([, value]) => value).map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-medium">{label}</dt>
          <dd className="break-all">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
