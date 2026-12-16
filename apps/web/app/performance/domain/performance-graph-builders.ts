import { MEAL_SLOTS, MEAL_SLOT_LABELS } from "../../nutrition/domain/nutrition";
import type { GraphCrumb, GraphDomainKey, GraphEdge, GraphMetric, GraphNode, GraphScene, GraphTaskGroup, GraphViewId, PerformanceGraphSnapshot } from "./graph-types";
import { formatPractice, hoursUntilNextLevel, sportDetailPath } from "./sport-practice";
import { MUSCLE_REGIONS } from "./strength-progress";

export const UNIFORM_NODE_RADIUS = 5.5;
export const OBSIDIAN_PALETTE = {
  hub: "#c2c2c2",
  parent: "#a6a6a6",
  leaf: "#868686",
  satellite: "#6e6e6e",
  hover: "#a882ff",
  hoverText: "#c4b5fd",
} as const;

const DOMAIN_ROUTE: Record<GraphDomainKey, { to: string; label: string }> = {
  sports: { to: "/workouts", label: "Open Workouts" },
  strength: { to: "/workouts", label: "Open Workouts" },
  nutrition: { to: "/nutrition", label: "Open Nutrition" },
  habits: { to: "/habits", label: "Open Habits" },
  schedule: { to: "/schedule", label: "Open Schedule" },
};
const ROOT_CRUMB: GraphCrumb = { label: "upLive", view: { kind: "root" } };
const TASK_GROUP_LABEL: Record<GraphTaskGroup, string> = { high: "High priority", medium: "Medium priority", low: "Low priority", none: "General", completed: "Completed" };

export const truncateLabel = (label: string, max = 22) => (label.length > max ? `${label.slice(0, max - 1)}…` : label);
export const formatHours = (hours: number) => `${Number.isInteger(Math.round(hours * 10) / 10) ? Math.round(hours * 10) / 10 : (Math.round(hours * 10) / 10).toFixed(1)} h`;
export const viewKey = (v: GraphViewId) => (v.kind === "domain" ? `domain:${v.domain}` : v.kind === "sport" ? `sport:${v.sportName}` : v.kind === "task-group" ? `task-group:${v.group}` : v.kind);

const domainCrumb = (domain: GraphDomainKey, label: string): GraphCrumb => ({ label, view: { kind: "domain", domain } });

type ItemSpec = Omit<GraphNode, "kind" | "tier" | "domain" | "radius" | "color"> & { domain: GraphDomainKey };
const item = (spec: ItemSpec): GraphNode => ({
  routeTo: DOMAIN_ROUTE[spec.domain].to,
  routeLabel: DOMAIN_ROUTE[spec.domain].label,
  ...spec,
  kind: "item",
  tier: 1,
  radius: UNIFORM_NODE_RADIUS,
  color: spec.drillTo ? OBSIDIAN_PALETTE.parent : OBSIDIAN_PALETTE.leaf,
});

const hubNode = (id: string, label: string, sublabel: string, domain: GraphDomainKey, metrics?: GraphMetric[], routeTo = DOMAIN_ROUTE[domain].to, routeLabel = DOMAIN_ROUTE[domain].label): GraphNode => ({
  id, label, sublabel, domain, kind: "hub", tier: 0, radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.hub, routeTo, routeLabel, metrics,
});

function starScene(view: GraphViewId, title: string, subtitle: string, breadcrumbs: GraphCrumb[], hub: GraphNode, children: GraphNode[], emptyHint?: GraphScene["emptyHint"]): GraphScene {
  const edges: GraphEdge[] = children.map((node) => ({ id: `${hub.id}->${node.id}`, source: hub.id, target: node.id, kind: "primary" }));
  return { view, title, subtitle, breadcrumbs, nodes: [hub, ...children], edges, emptyHint };
}

export function buildSportsScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const activities = snapshot.sports.activities;
  const totalHours = activities.reduce((sum, a) => sum + a.hours, 0);
  const hub = hubNode("domain:sports", "Sports", `${activities.length} sports · ${formatHours(totalHours)}`, "sports", [{ label: "Sports", value: String(activities.length) }, { label: "Practice", value: formatHours(totalHours) }]);
  const children = activities.map((a) => item({
    id: `sport:${a.name}`, label: a.name, sublabel: formatPractice(a.level, a.hours), domain: "sports",
    drillTo: { kind: "sport", sportName: a.name }, routeTo: sportDetailPath(a.name), routeLabel: "Open sport detail",
    metrics: [
      { label: "Level", value: String(a.level) }, { label: "Hours", value: formatHours(a.hours) },
      { label: "Next level", value: `${hoursUntilNextLevel(a.level, a.hours)} h` },
      { label: "Sessions", value: String(a.sessions.length) },
      { label: "Milestones", value: `${a.milestones.filter((m) => m.status === "completed").length}/${a.milestones.length}` },
    ],
  }));
  const emptyHint = activities.length === 0 ? { text: "Complete a sport or cardio workout to unlock sport nodes.", routeTo: "/workouts", routeLabel: "Go to Workouts" } : undefined;
  return starScene({ kind: "domain", domain: "sports" }, "Sports", "Level & practice hours per sport", [ROOT_CRUMB, domainCrumb("sports", "Sports")], hub, children, emptyHint);
}

export function buildSportDetailScene(sportName: string, snapshot: PerformanceGraphSnapshot): GraphScene {
  const activity = snapshot.sports.activities.find((a) => a.name === sportName);
  const crumbs: GraphCrumb[] = [ROOT_CRUMB, domainCrumb("sports", "Sports"), { label: sportName, view: { kind: "sport", sportName } }];
  const detailRoute = sportDetailPath(sportName);
  if (!activity) {
    return starScene({ kind: "sport", sportName }, sportName, "No sessions logged yet", crumbs, hubNode(`sport:${sportName}`, sportName, "0 h", "sports", undefined, detailRoute, "Open sport detail"), [], { text: "No completed sessions for this sport yet.", routeTo: "/workouts", routeLabel: "Log workout" });
  }
  const hub = hubNode(`sport:${sportName}`, sportName, formatPractice(activity.level, activity.hours), "sports", [{ label: "Level", value: String(activity.level) }, { label: "Hours", value: formatHours(activity.hours) }, { label: "Sessions", value: String(activity.sessions.length) }], detailRoute, "Open sport detail");
  const children: GraphNode[] = [
    ...activity.sessions.slice(0, 10).map((s) => item({
      id: `sport-session:${s.id}`, label: s.occurred_on, domain: "sports",
      sublabel: s.distance_km > 0 ? `${Math.round(s.duration_seconds / 60)} min · ${s.distance_km} km` : `${Math.round(s.duration_seconds / 60)} min`,
      routeTo: `/workouts/sessions/${s.id}`, routeLabel: "Open workout session",
    })),
    ...activity.milestones.slice(0, 8).map((m) => item({
      id: `milestone:${m.id}`, label: m.title, sublabel: m.status === "completed" ? "Completed" : "Open milestone",
      domain: "sports", routeTo: detailRoute, routeLabel: "Open sport detail",
    })),
    item({ id: `next-level:${sportName}`, label: `Level ${activity.level + 1}`, sublabel: `${hoursUntilNextLevel(activity.level, activity.hours)} h left`, domain: "sports", routeTo: detailRoute, routeLabel: "Open sport detail" }),
  ];
  return starScene({ kind: "sport", sportName }, sportName, formatPractice(activity.level, activity.hours), crumbs, hub, children);
}

export function buildStrengthScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const s = snapshot.strength;
  const hub = hubNode("domain:strength", "Strength", `Score ${s.score.toLocaleString()} (28d)`, "strength", [{ label: "Score", value: s.score.toLocaleString() }, { label: "Volume", value: `${s.volume_load.toLocaleString()} kg×reps` }]);
  const children: GraphNode[] = [
    ...MUSCLE_REGIONS.map((r) => item({
      id: `muscle:${r}`, label: r[0].toUpperCase() + r.slice(1), domain: "strength",
      sublabel: `${s.muscle_sets[r]} sets · ${s.muscles[r] === "neutral" ? "resting" : s.muscles[r]}`,
      metrics: [{ label: "7d sets", value: String(s.muscle_sets[r]) }, { label: "Stimulus", value: s.muscles[r] }],
    })),
    item({ id: "strength:volume", label: "Volume Load", sublabel: `${s.volume_load.toLocaleString()} kg×reps`, domain: "strength" }),
    item({ id: "strength:progressions", label: "Progressions", sublabel: `+${s.progression_hits} hits`, domain: "strength" }),
    item({ id: "strength:protein", label: "Protein Bonus", sublabel: `${s.protein_bonus_days} days`, domain: "strength", routeTo: "/nutrition", routeLabel: "Open Nutrition" }),
  ];
  return starScene({ kind: "domain", domain: "strength" }, "Strength", "7-day muscle stimulus & 28-day progression", [ROOT_CRUMB, domainCrumb("strength", "Strength")], hub, children);
}

export function buildNutritionScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const delta = snapshot.balance.days.filter((d) => d.date <= snapshot.todayIso).reduce((sum, d) => sum + d.spent_kcal - d.eaten_kcal, 0);
  const d = snapshot.diary;
  const hub = hubNode("domain:nutrition", "Nutrition", d ? `${Math.round(d.totals.calories)} / ${d.displayed_calories_target} kcal today` : `${Math.abs(delta).toLocaleString()} kcal ${delta >= 0 ? "deficit" : "surplus"}`, "nutrition");
  const children: GraphNode[] = [item({ id: "nutrition:weekly-energy", label: "Weekly Energy", sublabel: `${Math.abs(delta).toLocaleString()} kcal ${delta >= 0 ? "deficit" : "surplus"}`, domain: "nutrition", drillTo: { kind: "energy-week" } })];
  if (d) {
    children.push(
      item({ id: "macro:calories", label: "Calories", sublabel: `${Math.round(d.totals.calories)} / ${d.displayed_calories_target} kcal`, domain: "nutrition" }),
      item({ id: "macro:protein", label: "Protein", sublabel: `${Math.round(d.totals.protein_g)} / ${d.goal.protein_target_g} g`, domain: "nutrition" }),
      item({ id: "macro:carbs", label: "Carbs", sublabel: `${Math.round(d.totals.carbs_g)} / ${d.goal.carbs_target_g} g`, domain: "nutrition" }),
      item({ id: "macro:fat", label: "Fat", sublabel: `${Math.round(d.totals.fat_g)} / ${d.goal.fat_target_g} g`, domain: "nutrition" }),
    );
    for (const slot of MEAL_SLOTS) {
      const items = d.entries.filter((e) => e.meal_slot === slot);
      if (items.length > 0) children.push(item({ id: `meal:${slot}`, label: MEAL_SLOT_LABELS[slot], sublabel: `${Math.round(items.reduce((s, e) => s + e.calories, 0))} kcal · ${items.length} items`, domain: "nutrition" }));
    }
  }
  return starScene({ kind: "domain", domain: "nutrition" }, "Nutrition", "Macros, meals & weekly energy balance", [ROOT_CRUMB, domainCrumb("nutrition", "Nutrition")], hub, children);
}

export function buildEnergyWeekScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const hub = hubNode("energy-week", "Weekly Energy", `${snapshot.balance.from} → ${snapshot.balance.to}`, "nutrition");
  const children = snapshot.balance.days.map((d) => {
    const future = d.date > snapshot.todayIso;
    return item({
      id: `day:${d.date}`, label: d.date, sublabel: future ? "Upcoming" : `${d.eaten_kcal} in · ${d.spent_kcal} out`, domain: "nutrition",
      metrics: future ? [{ label: "Status", value: "Upcoming" }] : [{ label: "Eaten", value: `${d.eaten_kcal} kcal` }, { label: "Spent", value: `${d.spent_kcal} kcal` }],
    });
  });
  return starScene({ kind: "energy-week" }, "Weekly Energy", "Daily balance across the week", [ROOT_CRUMB, domainCrumb("nutrition", "Nutrition"), { label: "Weekly Energy", view: { kind: "energy-week" } }], hub, children);
}

export function buildHabitsScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const active = (snapshot.habits ?? []).filter((h) => !h.archived);
  const doneToday = active.filter((h) => h.today_count >= h.target_per_day).length;
  const hub = hubNode("domain:habits", "Habits", `${doneToday}/${active.length} done today`, "habits");
  const children = active.slice(0, 16).map((h) => item({
    id: `habit:${h.id}`, label: h.title, sublabel: `${h.current_streak}d streak · ${h.today_count}/${h.target_per_day}`, domain: "habits",
    metrics: [{ label: "Today", value: `${h.today_count}/${h.target_per_day}` }, { label: "Streak", value: `${h.current_streak}d` }, { label: "Best", value: `${h.best_streak}d` }, { label: "Category", value: h.category }],
  }));
  const emptyHint = snapshot.habits && active.length === 0 ? { text: "Create a habit to see streak nodes here.", routeTo: "/habits/new", routeLabel: "New habit" } : undefined;
  return starScene({ kind: "domain", domain: "habits" }, "Habits", "Active habits, streaks & daily targets", [ROOT_CRUMB, domainCrumb("habits", "Habits")], hub, children, emptyHint);
}

export function buildScheduleScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const tasks = snapshot.tasks ?? [];
  const pending = tasks.filter((t) => t.status === "pending");
  const completed = tasks.filter((t) => t.status === "completed");
  const hub = hubNode("domain:schedule", "Schedule", `${pending.length} open · ${completed.length} done`, "schedule");
  const children: GraphNode[] = [];
  if (pending.length <= 12) {
    for (const t of pending) children.push(item({ id: `task:${t.id}`, label: t.title, sublabel: t.priority !== "none" ? `${t.priority} priority` : "Open task", domain: "schedule" }));
  } else {
    for (const p of ["high", "medium", "low", "none"] as const) {
      const count = pending.filter((t) => t.priority === p).length;
      if (count > 0) children.push(item({ id: `task-group:${p}`, label: TASK_GROUP_LABEL[p], sublabel: `${count} open`, domain: "schedule", drillTo: { kind: "task-group", group: p } }));
    }
  }
  if (completed.length > 0) children.push(item({ id: "task-group:completed", label: "Completed", sublabel: `${completed.length} tasks`, domain: "schedule", drillTo: { kind: "task-group", group: "completed" } }));
  const emptyHint = snapshot.tasks && tasks.length === 0 ? { text: "Add a task in Schedule to see it in your graph.", routeTo: "/schedule", routeLabel: "Go to Schedule" } : undefined;
  return starScene({ kind: "domain", domain: "schedule" }, "Schedule", "Pending & completed tasks by priority", [ROOT_CRUMB, domainCrumb("schedule", "Schedule")], hub, children, emptyHint);
}

export function buildTaskGroupScene(group: GraphTaskGroup, snapshot: PerformanceGraphSnapshot): GraphScene {
  const tasks = (snapshot.tasks ?? []).filter((t) => (group === "completed" ? t.status === "completed" : t.status === "pending" && t.priority === group));
  const title = TASK_GROUP_LABEL[group];
  const hub = hubNode(`task-group:${group}`, title, `${tasks.length} tasks`, "schedule");
  const children = tasks.slice(0, 16).map((t) => item({ id: `task:${t.id}`, label: t.title, sublabel: t.status === "completed" ? "Completed" : t.priority, domain: "schedule" }));
  return starScene({ kind: "task-group", group }, title, `${tasks.length} tasks`, [ROOT_CRUMB, domainCrumb("schedule", "Schedule"), { label: title, view: { kind: "task-group", group } }], hub, children);
}
