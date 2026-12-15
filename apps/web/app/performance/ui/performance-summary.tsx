import { AimOutlined, FireOutlined, ThunderboltOutlined } from "@ant-design/icons";
import type { EnergyBalance, PerformanceSettings } from "../domain/energy-balance";
import type { StrengthProgress } from "../domain/strength-progress";

function weekStatus(balance: EnergyBalance, today: string) {
  if (balance.to < today) return "Completed";
  if (balance.from > today) return "Upcoming";
  if (balance.to > today) return "Partial week";
  return "On track";
}

function profileLine(settings: PerformanceSettings) {
  if (!settings.sex || settings.age_years == null || settings.height_cm == null) return "Basal profile is not set yet.";
  const sex = settings.sex === "female" ? "Female" : "Male";
  return `Basal profile: ${sex}, ${settings.age_years}y, ${settings.height_cm} cm`;
}

type PerformanceSummaryProps = {
  balance: EnergyBalance;
  strength: StrengthProgress;
  today: string;
  settings: PerformanceSettings;
  dailyTarget: number;
};

export function PerformanceSummary({ balance, strength, today, settings, dailyTarget }: PerformanceSummaryProps) {
  const past = balance.days.filter((day) => day.date <= today);
  const eaten = past.reduce((sum, day) => sum + day.eaten_kcal, 0);
  const spent = past.reduce((sum, day) => sum + day.spent_kcal, 0);
  const deficit = spent - eaten;
  const status = weekStatus(balance, today);

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">{deficit >= 0 ? "Estimated deficit" : "Estimated surplus"}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><FireOutlined /></span>
        </div>
        <div className="mt-3">
          <div className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{Math.abs(deficit).toLocaleString()} <span className="text-sm font-medium text-slate-400">kcal</span></div>
          <p className="mt-1.5 text-xs tabular-nums text-slate-500"><span className="font-medium text-slate-700">{eaten.toLocaleString()}</span> eaten <span className="mx-1 text-slate-300">•</span> <span className="font-medium text-slate-700">{spent.toLocaleString()}</span> spent</p>
        </div>
      </article>
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Daily calorie target</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><AimOutlined /></span>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{dailyTarget.toLocaleString()} <span className="text-sm font-medium text-slate-400">kcal</span></div>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${status === "Partial week" ? "border-amber-200/80 bg-amber-50 text-amber-700" : "border-emerald-200/80 bg-emerald-50 text-emerald-700"}`}>{status}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">{profileLine(settings)}</p>
        </div>
      </article>
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Training load (28d)</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><ThunderboltOutlined /></span>
        </div>
        <div className="mt-3">
          <div className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{strength.score.toLocaleString()} <span className="text-sm font-medium text-slate-400">score</span></div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600">Vol: {strength.volume_load.toLocaleString()} kg×reps</span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600">+{strength.progression_hits} load</span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600">Protein: {strength.protein_bonus_days}d</span>
          </div>
        </div>
      </article>
    </section>
  );
}
