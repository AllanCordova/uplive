import { Link } from "react-router";
import { BackButton } from "../../components/back-button";
import {
  formatPractice,
  hoursUntilNextLevel,
  sessionHistoryPath,
  type SportActivity,
} from "../domain/sport-practice";

type SportDetailProps = {
  activity: SportActivity | null;
};

function sessionLine(seconds: number, distance: number) {
  const parts = [`${Math.round(seconds / 60)} min`];
  if (distance > 0) parts.push(`${distance} km`);
  return parts.join(" · ");
}

export function SportDetail({ activity }: SportDetailProps) {
  if (!activity) {
    return (
      <section className="space-y-4">
        <BackButton fallbackTo="/performance" label="Back" />
        <p className="text-sm text-slate-500">This sport has no completed workouts yet.</p>
      </section>
    );
  }
  const distance = activity.sessions.reduce((sum, session) => sum + session.distance_km, 0);
  const remaining = hoursUntilNextLevel(activity.level, activity.hours);

  return (
    <section className="space-y-6">
      <div>
        <BackButton fallbackTo="/performance" label="Back" />
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{activity.name}</h1>
        <p className="mt-1 text-slate-600">{formatPractice(activity.level, activity.hours)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Sessions</p>
          <p className="text-lg font-semibold text-slate-900">{activity.sessions.length}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Distance</p>
          <p className="text-lg font-semibold text-slate-900">{distance > 0 ? `${distance} km` : "—"}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Next level</p>
          <p className="text-lg font-semibold text-slate-900">{remaining} h</p>
        </article>
      </div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">Workouts in this level</h2>
        <Link to={sessionHistoryPath(activity.name)} className="text-sm font-medium text-blue-600">
          Session history
        </Link>
      </div>
      <ul className="space-y-2">
        {activity.sessions.map((session) => (
          <li key={session.id}>
            <Link
              to={`/workouts/sessions/${session.id}`}
              className="flex items-baseline justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-blue-200"
            >
              <span className="text-slate-800">{session.occurred_on}</span>
              <span className="text-sm tabular-nums text-slate-600">{sessionLine(session.duration_seconds, session.distance_km)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
