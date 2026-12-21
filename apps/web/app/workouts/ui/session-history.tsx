import { DatePicker, Select } from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "../../components/page-header";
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
      <PageHeader
        className="!mb-2"
        back={{ fallbackTo: "/workouts", label: "Back" }}
        title={activity ? `${activity} history` : "Session history"}
        actions={
          activity ? (
            <Link to="/workouts/history" className="text-sm font-medium text-[#8a6232]">
              All sessions
            </Link>
          ) : undefined
        }
      />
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
        <div className="hidden sm:flex">
          <DatePicker.RangePicker
            aria-label="Date"
            className="w-full"
            value={[from ? dayjs(from) : null, to ? dayjs(to) : null]}
            onChange={(dates) => {
              setFrom(dates?.[0]?.format("YYYY-MM-DD") ?? null);
              setTo(dates?.[1]?.format("YYYY-MM-DD") ?? null);
              setPage(1);
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:hidden">
          <DatePicker
            aria-label="From date"
            placeholder="From"
            className="w-full"
            value={from ? dayjs(from) : null}
            onChange={(date) => {
              setFrom(date?.format("YYYY-MM-DD") ?? null);
              setPage(1);
            }}
          />
          <DatePicker
            aria-label="To date"
            placeholder="To"
            className="w-full"
            value={to ? dayjs(to) : null}
            onChange={(date) => {
              setTo(date?.format("YYYY-MM-DD") ?? null);
              setPage(1);
            }}
          />
        </div>
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-slate-500">No completed sessions yet.</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((session) => (
            <li key={session.id}>
              <Link
                to={`/workouts/sessions/${session.id}`}
                className="block rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-[#8a6232]/40"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-medium text-slate-900">{session.name}</span>
                  <span className="shrink-0 text-xs text-slate-500 tabular-nums sm:text-sm">{session.occurred_on}</span>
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
