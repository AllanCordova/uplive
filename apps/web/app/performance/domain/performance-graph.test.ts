import { describe, expect, it } from "vitest";
import { createSimNodes, stepSimNodes } from "./graph-physics";
import type { PerformanceGraphSnapshot } from "./graph-types";
import { buildGraphScene, parentViewOf } from "./performance-graph";
import { OBSIDIAN_PALETTE, UNIFORM_NODE_RADIUS } from "./performance-graph-builders";

const SNAPSHOT: PerformanceGraphSnapshot = {
  userName: "Allan",
  todayIso: "2026-12-16",
  balance: {
    from: "2026-12-14",
    to: "2026-12-20",
    include_workout_calories_in_target: false,
    profile_complete: true,
    notes: [],
    eaten_kcal: 3800,
    spent_kcal: 4400,
    balance_kcal: -600,
    days: [
      { date: "2026-12-14", eaten_kcal: 1900, basal_kcal: 1750, workout_kcal: 300, spent_kcal: 2050, balance_kcal: -150, workout_note: null, calories_target: 2000, displayed_calories_target: 2000 },
      { date: "2026-12-15", eaten_kcal: 1900, basal_kcal: 1750, workout_kcal: 600, spent_kcal: 2350, balance_kcal: -450, workout_note: null, calories_target: 2000, displayed_calories_target: 2000 },
      { date: "2026-12-17", eaten_kcal: 0, basal_kcal: null, workout_kcal: null, spent_kcal: 0, balance_kcal: 0, workout_note: null, calories_target: 2000, displayed_calories_target: 2000 },
    ],
  },
  strength: {
    from: "2026-11-19",
    to: "2026-12-16",
    score: 4200,
    volume_load: 3600,
    progression_hits: 3,
    protein_bonus_days: 5,
    days: [],
    muscles: { chest: "high", back: "mid", shoulders: "low", arms: "neutral", legs: "high", core: "neutral" },
    muscle_sets: { chest: 9, back: 5, shoulders: 2, arms: 0, legs: 10, core: 0 },
  },
  sports: {
    activities: [
      {
        name: "Tennis",
        hours: 4,
        level: 2,
        sessions: [{ id: 31, occurred_on: "2026-12-12", duration_seconds: 14400, distance_km: 0 }],
        milestones: [{ id: 1, activity_name: "Tennis", title: "10h rally streak", distance_km: null, duration_seconds: 36000, status: "open", completed_on: null }],
      },
      {
        name: "Running",
        hours: 18,
        level: 4,
        sessions: [{ id: 32, occurred_on: "2026-12-14", duration_seconds: 3600, distance_km: 10 }],
        milestones: [{ id: 2, activity_name: "Running", title: "10k run", distance_km: 10, duration_seconds: null, status: "completed", completed_on: "2026-12-14" }],
      },
    ],
    activity_names: ["Tennis", "Running"],
  },
  habits: [
    { id: 1, title: "Hydrate", description: null, color: "blue", category: "health", schedule_days: [0, 1, 2, 3, 4, 5, 6], archived: false, position: 0, target_per_day: 1, current_streak: 6, best_streak: 12, today_count: 1, created_at: "", updated_at: "" },
  ],
  tasks: [
    { id: 10, title: "Buy strings", description: null, position: 0, status: "pending", completed_at: null, due_at: null, priority: "high", starred: true, color: "none", created_at: "", updated_at: "" },
    { id: 11, title: "Old task", description: null, position: 1, status: "completed", completed_at: "2026-12-15", due_at: null, priority: "none", starred: false, color: "none", created_at: "", updated_at: "" },
  ],
};

describe("performanceGraph", () => {
  it("builds root constellation with all five domains, satellites, and cross edges", () => {
    const scene = buildGraphScene({ kind: "root" }, SNAPSHOT);
    expect(scene.nodes.map((n) => n.id)).toContain("core:uplive");
    for (const domain of ["sports", "strength", "nutrition", "habits", "schedule"]) {
      expect(scene.nodes.some((n) => n.id === `domain:${domain}`)).toBe(true);
    }
    expect(scene.nodes.some((n) => n.id === "sat:sport:Running")).toBe(true);
    expect(scene.edges.some((e) => e.kind === "cross")).toBe(true);
  });

  it("renders sports domain with level & hours, uniform radius, and calm resting grays", () => {
    const root = buildGraphScene({ kind: "root" }, SNAPSHOT);
    const restingShades = new Set<string>([
      OBSIDIAN_PALETTE.hub,
      OBSIDIAN_PALETTE.parent,
      OBSIDIAN_PALETTE.leaf,
      OBSIDIAN_PALETTE.satellite,
    ]);
    for (const node of root.nodes) {
      expect(node.radius).toBe(UNIFORM_NODE_RADIUS);
      expect(restingShades.has(node.color)).toBe(true);
      expect(node.color).not.toBe(OBSIDIAN_PALETTE.hover);
    }
    expect(root.nodes.find((n) => n.id === "core:uplive")?.color).toBe(OBSIDIAN_PALETTE.hub);
    expect(root.nodes.find((n) => n.id === "domain:sports")?.color).toBe(OBSIDIAN_PALETTE.parent);
    expect(root.nodes.find((n) => n.id === "sat:sport:Running")?.color).toBe(OBSIDIAN_PALETTE.satellite);

    const scene = buildGraphScene({ kind: "domain", domain: "sports" }, SNAPSHOT);
    const tennis = scene.nodes.find((n) => n.id === "sport:Tennis");
    const running = scene.nodes.find((n) => n.id === "sport:Running");

    expect(tennis?.sublabel).toBe("Level 2 · 4 h");
    expect(running?.sublabel).toBe("Level 4 · 18 h");
    expect(tennis?.radius).toBe(UNIFORM_NODE_RADIUS);
    expect(running?.radius).toBe(UNIFORM_NODE_RADIUS);
    expect(tennis?.color).toBe(OBSIDIAN_PALETTE.parent);
    expect(scene.nodes.find((n) => n.id === "domain:sports")?.color).toBe(OBSIDIAN_PALETTE.hub);

    const detail = buildGraphScene({ kind: "sport", sportName: "Tennis" }, SNAPSHOT);
    expect(detail.nodes.find((n) => n.id === "sport-session:31")?.color).toBe(OBSIDIAN_PALETTE.leaf);

    const empty = buildGraphScene({ kind: "domain", domain: "sports" }, { ...SNAPSHOT, sports: { activities: [], activity_names: [] } });
    expect(empty.emptyHint?.routeTo).toBe("/workouts");
  });

  it("drills into individual sport with sessions, milestones, next level, and 3 breadcrumbs", () => {
    const scene = buildGraphScene({ kind: "sport", sportName: "Tennis" }, SNAPSHOT);
    expect(scene.breadcrumbs.map((c) => c.label)).toEqual(["upLive", "Sports", "Tennis"]);
    expect(scene.nodes.some((n) => n.id === "sport-session:31" && n.sublabel === "240 min")).toBe(true);
    expect(scene.nodes.some((n) => n.id === "milestone:1" && n.label === "10h rally streak")).toBe(true);
    expect(scene.nodes.some((n) => n.id === "next-level:Tennis" && n.label === "Level 3")).toBe(true);
  });

  it("builds strength, nutrition, energy-week, habits, and schedule scenes + parentViewOf", () => {
    expect(buildGraphScene({ kind: "domain", domain: "strength" }, SNAPSHOT).nodes.some((n) => n.id === "muscle:chest")).toBe(true);
    expect(buildGraphScene({ kind: "domain", domain: "nutrition" }, SNAPSHOT).nodes.some((n) => n.id === "nutrition:weekly-energy")).toBe(true);
    expect(buildGraphScene({ kind: "energy-week" }, SNAPSHOT).nodes.some((n) => n.id === "day:2026-12-17" && n.sublabel === "Upcoming")).toBe(true);
    expect(buildGraphScene({ kind: "domain", domain: "habits" }, SNAPSHOT).nodes.some((n) => n.label === "Hydrate")).toBe(true);
    expect(buildGraphScene({ kind: "domain", domain: "schedule" }, SNAPSHOT).nodes.some((n) => n.label === "Buy strings")).toBe(true);

    expect(parentViewOf({ kind: "root" })).toBeNull();
    expect(parentViewOf({ kind: "domain", domain: "sports" })).toEqual({ kind: "root" });
    expect(parentViewOf({ kind: "sport", sportName: "Tennis" })).toEqual({ kind: "domain", domain: "sports" });
    expect(parentViewOf({ kind: "energy-week" })).toEqual({ kind: "domain", domain: "nutrition" });
    expect(parentViewOf({ kind: "task-group", group: "completed" })).toEqual({ kind: "domain", domain: "schedule" });
  });

  it("places finite coordinates and keeps pinned node fixed during physics steps", () => {
    const scene = buildGraphScene({ kind: "root" }, SNAPSHOT);
    const sim = createSimNodes(scene.nodes, scene.edges);
    const sports = sim.find((n) => n.id === "domain:sports")!;
    sports.x = 240;
    sports.y = -110;

    stepSimNodes(sim, scene.edges, "domain:sports");
    expect(sports.x).toBe(240);
    expect(sports.y).toBe(-110);
    for (const node of sim) {
      expect(Number.isFinite(node.x)).toBe(true);
      expect(Number.isFinite(node.y)).toBe(true);
    }
  });

  it("blooms nodes outward from near center toward equilibrium coordinates", () => {
    const scene = buildGraphScene({ kind: "root" }, SNAPSHOT);
    const bloom = createSimNodes(scene.nodes, scene.edges, { bloom: true });
    const sports = bloom.find((n) => n.id === "domain:sports")!;
    const startDist = Math.hypot(sports.x, sports.y);
    const homeDist = Math.hypot(sports.homeX, sports.homeY);

    expect(startDist).toBeLessThan(homeDist * 0.5);

    for (let step = 0; step < 30; step += 1) {
      stepSimNodes(bloom, scene.edges, null);
    }

    const settledDist = Math.hypot(sports.x, sports.y);
    expect(settledDist).toBeGreaterThan(startDist);
    expect(Number.isFinite(settledDist)).toBe(true);
  });
});
