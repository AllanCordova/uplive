import { DatePicker, Select } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import { BackButton } from "../../components/back-button";
import { Paginator } from "../../components/paginator";
import { ACTIVITY_KINDS, ACTIVITY_KIND_LABELS, type ActivityKind, type WorkoutSession } from "../domain/workout";
import { filterSessionHistory, HISTORY_PAGE_SIZE, pageOf } from "../domain/session-history";

type SessionHistoryProps = {
  sessions: WorkoutSession[];
  activity: string | null;
};

function practiceLine(session: WorkoutSession, activity: string | null) {
  const exercises = activity
    ? session.exercises.filter((exercise) => exercise.exercise_name === activity)
    : session.exercises;
  return exercises.map((exercise) => {
    const seconds = exercise.sets.reduce((sum, set) => sum + (set.duration_seconds ?? 0), 0);
    const distance = exercise.sets.reduce((sum, set) => sum + (set.distance_km ?? 0), 0);
    const bits = [exercise.exercise_name];
    if (seconds > 0) bits.push(`${Math.round(seconds / 60)} min`);
    if (distance > 0) bits.push(`${distance} km`);
    return bits.join(" · ");
  }).join(", ");
}

export function SessionHistory({ sessions, activity }: SessionHistoryProps) {
  const [category, setCategory] = useState<ActivityKind | "all">("all");
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const filtered = filterSessionHistory(sessions, { activity, category, from, to });
  const visible = pageOf(filtered, page);

  function changeCategory(value: ActivityKind | "all") {
    setCategory(value);
    setPage(1);
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <BackButton fallbackTo="/workouts" label="Back" />
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            {activity ? `${activity} history` : "Session history"}
          </h1>
        </div>
        {activity && (
          <Link to="/workouts/history" className="text-sm font-medium text-blue-600">All sessions</Link>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          aria-label="Category"
          value={category}
          options={[
            { value: "all", label: "All categories" },
            ...ACTIVITY_KINDS.map((kind) => ({ value: kind, label: ACTIVITY_KIND_LABELS[kind] })),
          ]}
          onChange={changeCategory}
        />
        <DatePicker.RangePicker
          aria-label="Date"
          className="w-full"
          onChange={(dates) => {
            setFrom(dates?.[0]?.format("YYYY-MM-DD") ?? null);
            setTo(dates?.[1]?.format("YYYY-MM-DD") ?? null);
            setPage(1);
          }}
        />
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-slate-500">No completed sessions yet.</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((session) => (
            <li key={session.id}>
              <Link
                to={`/workouts/sessions/${session.id}`}
                className="block rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-blue-200"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium text-slate-900">{session.name}</span>
                  <span className="text-sm text-slate-500">{session.occurred_on}</span>
                </span>
                <span className="mt-1 block text-sm text-slate-600">{practiceLine(session, activity)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Paginator page={page} pageSize={HISTORY_PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
    </section>
  );
}
