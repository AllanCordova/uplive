import type { GraphEdge, GraphNode, GraphScene, GraphViewId, PerformanceGraphSnapshot } from "./graph-types";
import {
  OBSIDIAN_PALETTE,
  UNIFORM_NODE_RADIUS,
  buildEnergyWeekScene,
  buildHabitsScene,
  buildNutritionScene,
  buildScheduleScene,
  buildSportDetailScene,
  buildSportsScene,
  buildStrengthScene,
  buildTaskGroupScene,
  formatHours,
} from "./performance-graph-builders";
import { MUSCLE_REGIONS } from "./strength-progress";

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "upLive";
}

function buildRootSatellites(snapshot: PerformanceGraphSnapshot): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const pushSat = (parentId: string, spec: Omit<GraphNode, "kind" | "tier" | "radius" | "color">) => {
    nodes.push({ ...spec, kind: "satellite", tier: 2, radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.satellite });
    edges.push({ id: `${parentId}->${spec.id}`, source: parentId, target: spec.id, kind: "satellite" });
  };

  for (const sport of [...snapshot.sports.activities].sort((a, b) => b.hours - a.hours).slice(0, 4)) {
    pushSat("domain:sports", {
      id: `sat:sport:${sport.name}`, label: sport.name, sublabel: `Lv ${sport.level} · ${formatHours(sport.hours)}`,
      domain: "sports", drillTo: { kind: "sport", sportName: sport.name },
      routeTo: `/performance/sports/${encodeURIComponent(sport.name)}`, routeLabel: "Open sport detail",
    });
  }

  for (const region of MUSCLE_REGIONS.filter((r) => snapshot.strength.muscle_sets[r] > 0).slice(0, 4)) {
    pushSat("domain:strength", {
      id: `sat:muscle:${region}`, label: region[0].toUpperCase() + region.slice(1), sublabel: `${snapshot.strength.muscle_sets[region]} sets`,
      domain: "strength", drillTo: { kind: "domain", domain: "strength" }, routeTo: "/workouts", routeLabel: "Open Workouts",
    });
  }

  pushSat("domain:nutrition", {
    id: "sat:energy-week", label: "Weekly Energy", sublabel: `${snapshot.balance.eaten_kcal.toLocaleString()} kcal`,
    domain: "nutrition", drillTo: { kind: "energy-week" }, routeTo: "/nutrition", routeLabel: "Open Nutrition",
  });
  if (snapshot.diary) {
    const d = snapshot.diary;
    pushSat("domain:nutrition", { id: "sat:protein", label: "Protein", sublabel: `${Math.round(d.totals.protein_g)}g`, domain: "nutrition", drillTo: { kind: "domain", domain: "nutrition" }, routeTo: "/nutrition" });
    pushSat("domain:nutrition", { id: "sat:calories", label: "Calories", sublabel: `${Math.round(d.totals.calories)} kcal`, domain: "nutrition", drillTo: { kind: "domain", domain: "nutrition" }, routeTo: "/nutrition" });
  }

  const activeHabits = (snapshot.habits ?? []).filter((h) => !h.archived);
  for (const habit of [...activeHabits].sort((a, b) => b.current_streak - a.current_streak).slice(0, 4)) {
    pushSat("domain:habits", { id: `sat:habit:${habit.id}`, label: habit.title, sublabel: `${habit.current_streak}d`, domain: "habits", drillTo: { kind: "domain", domain: "habits" }, routeTo: "/habits", routeLabel: "Open Habits" });
  }

  for (const task of (snapshot.tasks ?? []).filter((t) => t.status === "pending").slice(0, 4)) {
    pushSat("domain:schedule", { id: `sat:task:${task.id}`, label: task.title, domain: "schedule", drillTo: { kind: "domain", domain: "schedule" }, routeTo: "/schedule", routeLabel: "Open Schedule" });
  }

  return { nodes, edges };
}

export function buildRootScene(snapshot: PerformanceGraphSnapshot): GraphScene {
  const sportCount = snapshot.sports.activities.length;
  const totalSportHours = snapshot.sports.activities.reduce((sum, a) => sum + a.hours, 0);
  const activeHabits = (snapshot.habits ?? []).filter((h) => !h.archived);
  const doneHabits = activeHabits.filter((h) => h.today_count >= h.target_per_day).length;
  const pendingTasks = (snapshot.tasks ?? []).filter((t) => t.status === "pending");
  const weekDelta = snapshot.balance.days.filter((d) => d.date <= snapshot.todayIso).reduce((sum, d) => sum + d.spent_kcal - d.eaten_kcal, 0);

  const hub: GraphNode = {
    id: "core:uplive", label: firstName(snapshot.userName), sublabel: "Life OS", domain: "core",
    kind: "hub", tier: 0, radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.hub,
    description: "Click any domain node to explore its connections.",
  };

  const domains: GraphNode[] = [
    {
      id: "domain:sports", label: "Sports", domain: "sports", kind: "domain", tier: 1,
      sublabel: sportCount > 0 ? `${sportCount} sports · ${formatHours(totalSportHours)}` : "No sports yet",
      radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.parent,
      drillTo: { kind: "domain", domain: "sports" }, routeTo: "/workouts", routeLabel: "Open Workouts",
      metrics: [{ label: "Sports", value: String(sportCount) }, { label: "Hours", value: formatHours(totalSportHours) }],
    },
    {
      id: "domain:strength", label: "Strength", domain: "strength", kind: "domain", tier: 1,
      sublabel: `Score ${snapshot.strength.score.toLocaleString()}`,
      radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.parent,
      drillTo: { kind: "domain", domain: "strength" }, routeTo: "/workouts", routeLabel: "Open Workouts",
      metrics: [{ label: "Score", value: snapshot.strength.score.toLocaleString() }, { label: "Volume", value: `${snapshot.strength.volume_load.toLocaleString()} kg×reps` }],
    },
    {
      id: "domain:nutrition", label: "Nutrition", domain: "nutrition", kind: "domain", tier: 1,
      radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.parent,
      sublabel: snapshot.diary ? `${Math.round(snapshot.diary.totals.calories)} kcal today` : `${Math.abs(weekDelta).toLocaleString()} kcal ${weekDelta >= 0 ? "deficit" : "surplus"}`,
      drillTo: { kind: "domain", domain: "nutrition" }, routeTo: "/nutrition", routeLabel: "Open Nutrition",
      metrics: [{ label: "7d balance", value: `${Math.abs(weekDelta).toLocaleString()} kcal` }],
    },
    {
      id: "domain:habits", label: "Habits", domain: "habits", kind: "domain", tier: 1,
      sublabel: snapshot.habits ? `${doneHabits}/${activeHabits.length} today` : "Explore habits",
      radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.parent,
      drillTo: { kind: "domain", domain: "habits" }, routeTo: "/habits", routeLabel: "Open Habits",
    },
    {
      id: "domain:schedule", label: "Schedule", domain: "schedule", kind: "domain", tier: 1,
      sublabel: snapshot.tasks ? `${pendingTasks.length} open tasks` : "Explore tasks",
      radius: UNIFORM_NODE_RADIUS, color: OBSIDIAN_PALETTE.parent,
      drillTo: { kind: "domain", domain: "schedule" }, routeTo: "/schedule", routeLabel: "Open Schedule",
    },
  ];

  const primaryEdges: GraphEdge[] = domains.map((node) => ({ id: `${hub.id}->${node.id}`, source: hub.id, target: node.id, kind: "primary" }));
  const crossEdges: GraphEdge[] = [
    { id: "cross:strength-nutrition", source: "domain:strength", target: "domain:nutrition", kind: "cross" },
    { id: "cross:sports-nutrition", source: "domain:sports", target: "domain:nutrition", kind: "cross" },
    { id: "cross:habits-schedule", source: "domain:habits", target: "domain:schedule", kind: "cross" },
  ];
  const satellites = buildRootSatellites(snapshot);

  return {
    view: { kind: "root" }, title: "upLive Graph", subtitle: "Domains & live connections",
    breadcrumbs: [{ label: "upLive", view: { kind: "root" } }],
    nodes: [hub, ...domains, ...satellites.nodes],
    edges: [...primaryEdges, ...satellites.edges, ...crossEdges],
  };
}

const DOMAIN_BUILDERS = {
  sports: buildSportsScene,
  strength: buildStrengthScene,
  nutrition: buildNutritionScene,
  habits: buildHabitsScene,
  schedule: buildScheduleScene,
} as const;

export function buildGraphScene(view: GraphViewId, snapshot: PerformanceGraphSnapshot): GraphScene {
  switch (view.kind) {
    case "root":
      return buildRootScene(snapshot);
    case "domain":
      return DOMAIN_BUILDERS[view.domain](snapshot);
    case "sport":
      return buildSportDetailScene(view.sportName, snapshot);
    case "energy-week":
      return buildEnergyWeekScene(snapshot);
    case "task-group":
      return buildTaskGroupScene(view.group, snapshot);
  }
}

export function parentViewOf(view: GraphViewId): GraphViewId | null {
  switch (view.kind) {
    case "root":
      return null;
    case "domain":
      return { kind: "root" };
    case "sport":
      return { kind: "domain", domain: "sports" };
    case "energy-week":
      return { kind: "domain", domain: "nutrition" };
    case "task-group":
      return { kind: "domain", domain: "schedule" };
  }
}
