import type { Habit } from "../../habits/domain/habit";
import type { DailyDiary } from "../../nutrition/domain/nutrition";
import type { Task } from "../../tasks/domain/task";
import type { EnergyBalance } from "./energy-balance";
import type { SportPractice } from "./sport-practice";
import type { StrengthProgress } from "./strength-progress";

export type GraphDomainKey = "sports" | "strength" | "nutrition" | "habits" | "schedule";

export type GraphTaskGroup = "high" | "medium" | "low" | "none" | "completed";

export type GraphViewId =
  | { kind: "root" }
  | { kind: "domain"; domain: GraphDomainKey }
  | { kind: "sport"; sportName: string }
  | { kind: "energy-week" }
  | { kind: "task-group"; group: GraphTaskGroup };

export type GraphNodeKind = "hub" | "domain" | "item" | "satellite";

export type GraphMetric = {
  label: string;
  value: string;
};

export type GraphNode = {
  id: string;
  label: string;
  sublabel?: string;
  domain: GraphDomainKey | "core";
  kind: GraphNodeKind;
  tier: 0 | 1 | 2;
  radius: number;
  color: string;
  drillTo?: GraphViewId;
  routeTo?: string;
  routeLabel?: string;
  metrics?: GraphMetric[];
  description?: string;
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  kind: "primary" | "satellite" | "cross";
};

export type GraphCrumb = {
  label: string;
  view: GraphViewId;
};

export type GraphScene = {
  view: GraphViewId;
  title: string;
  subtitle: string;
  breadcrumbs: GraphCrumb[];
  nodes: GraphNode[];
  edges: GraphEdge[];
  emptyHint?: {
    text: string;
    routeTo: string;
    routeLabel: string;
  };
};

export type PerformanceGraphExtraData = {
  habits?: Habit[];
  tasks?: Task[];
  diary?: DailyDiary;
};

export type PerformanceGraphSnapshot = PerformanceGraphExtraData & {
  userName: string;
  todayIso: string;
  balance: EnergyBalance;
  strength: StrengthProgress;
  sports: SportPractice;
};
