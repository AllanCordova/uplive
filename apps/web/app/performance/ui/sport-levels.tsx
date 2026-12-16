import { Link } from "react-router";
import { formatPractice, sportDetailPath, type SportPractice } from "../domain/sport-practice";

type SportLevelsProps = {
  practice: SportPractice;
};

export function SportLevels({ practice }: SportLevelsProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">Sport practice</h2>
        <p className="mt-0.5 text-xs text-slate-500">Each sport or cardio workout you complete shows up here.</p>
      </div>
      {practice.activities.length === 0 ? (
        <p className="text-sm text-slate-500">Log a sport or cardio workout to start a level.</p>
      ) : (
        <ul className="space-y-3">
          {practice.activities.map((activity) => (
            <li key={activity.name}>
              <Link
                to={sportDetailPath(activity.name)}
                className="flex items-baseline justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3 hover:border-blue-200"
              >
                <span className="font-medium text-slate-900">{activity.name}</span>
                <span className="text-sm tabular-nums text-slate-600">{formatPractice(activity.level, activity.hours)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
