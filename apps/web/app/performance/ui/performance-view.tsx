import { AppstoreOutlined, DeploymentUnitOutlined, InfoCircleOutlined, LeftOutlined, RightOutlined, SlidersOutlined } from "@ant-design/icons";
import { App, Button, Tooltip, Typography } from "antd";
import { motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import type { PerformanceServices } from "../composition";
import type { EnergyBalance, PerformanceSettings } from "../domain/energy-balance";
import type { PerformanceGraphExtraData } from "../domain/graph-types";
import type { SportPractice } from "../domain/sport-practice";
import type { StrengthProgress } from "../domain/strength-progress";
import { shiftIsoDate } from "../domain/week-range";
import { BodyProfileModal } from "./body-profile-modal";
import { EnergyBalanceChart } from "./energy-balance-chart";
import { MuscleSilhouette } from "./muscle-silhouette";
import { PerformanceGraphView } from "./performance-graph-view";
import { PerformanceSummary } from "./performance-summary";
import { SportLevels } from "./sport-levels";

type PerformanceViewProps = {
  userName?: string;
  initialBalance: EnergyBalance;
  initialSettings: PerformanceSettings;
  strength: StrengthProgress;
  sports: SportPractice;
  todayIso: string;
  services: PerformanceServices;
  loadGraphData?: () => Promise<PerformanceGraphExtraData>;
};

function weekLabel(from: string, to: string) {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  const fmt = { day: "numeric", month: "short", year: "numeric" } as const;
  return `${start.toLocaleDateString(undefined, fmt)} – ${end.toLocaleDateString(undefined, fmt)}`;
}

function dailyTargetOf(balance: EnergyBalance, today: string) {
  const past = [...balance.days].reverse().find((day) => day.date <= today && day.calories_target > 0);
  return past?.calories_target ?? balance.days.find((day) => day.calories_target > 0)?.calories_target ?? 0;
}

export function PerformanceView({ userName, initialBalance, initialSettings, strength, sports, todayIso, services, loadGraphData }: PerformanceViewProps) {
  const { message } = App.useApp();
  const [balance, setBalance] = useState(initialBalance);
  const [settings, setSettings] = useState(initialSettings);
  const [busy, setBusy] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"dashboard" | "graph">("dashboard");
  const [graphExtra, setGraphExtra] = useState<PerformanceGraphExtraData>({});
  const [graphLoaded, setGraphLoaded] = useState(false);
  const [loadingGraph, setLoadingGraph] = useState(false);
  const dailyTarget = dailyTargetOf(balance, todayIso);

  async function openGraphView() {
    setViewMode("graph");
    if (graphLoaded || !loadGraphData) return;
    setLoadingGraph(true);
    try {
      setGraphExtra(await loadGraphData());
      setGraphLoaded(true);
    } catch {
      // Keep graph usable with core performance domains even if optional domains fail
    } finally {
      setLoadingGraph(false);
    }
  }

  async function showWeek(from: string) {
    setBusy(true);
    try {
      setBalance(await services.getEnergyBalance(from, shiftIsoDate(from, 6), todayIso));
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not load the week");
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(values: { sex: PerformanceSettings["sex"]; age_years: number | null; height_cm: number | null }) {
    setBusy(true);
    try {
      const saved = await services.updateSettings(values);
      setSettings(saved);
      setBalance(await services.getEnergyBalance(balance.from, balance.to, todayIso));
      setProfileOpen(false);
      message.success("Body profile updated");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not save the profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Typography.Title level={2} className="!mb-0">Performance</Typography.Title>
          <p className="mt-1 text-sm text-slate-500">Weekly energy, recent training load, and sport practice.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <Button type="text" icon={<LeftOutlined />} aria-label="Previous week" disabled={busy} onClick={() => void showWeek(shiftIsoDate(balance.from, -7))} />
            <span className="px-3 text-sm font-medium tabular-nums text-slate-800">{weekLabel(balance.from, balance.to)}</span>
            <Button type="text" icon={<RightOutlined />} aria-label="Next week" disabled={busy} onClick={() => void showWeek(shiftIsoDate(balance.from, 7))} />
          </div>
          <Button icon={<SlidersOutlined />} onClick={() => setProfileOpen(true)}>Body profile</Button>
          {viewMode === "dashboard" ? (
            <Button icon={<DeploymentUnitOutlined />} onClick={() => void openGraphView()}>
              Graph view
            </Button>
          ) : (
            <Button type="primary" icon={<AppstoreOutlined />} onClick={() => setViewMode("dashboard")}>
              Dashboard
            </Button>
          )}
        </div>
      </div>

      <MotionConfig reducedMotion="user">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 10, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {viewMode === "graph" ? (
            <PerformanceGraphView
              snapshot={{
                userName: userName ?? "upLive",
                todayIso,
                balance,
                strength,
                sports,
                ...graphExtra,
              }}
              loadingDomains={loadingGraph}
            />
          ) : (
            <div className="space-y-6">
              <PerformanceSummary balance={balance} strength={strength} today={todayIso} settings={settings} dailyTarget={dailyTarget} />

              <section className="grid items-stretch gap-6 lg:grid-cols-12">
                <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
                  <div>
                    <div className="mb-6 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-slate-900">Energy</h2>
                        <p className="mt-0.5 text-xs text-slate-500">Daily calories eaten vs. spent across the week</p>
                      </div>
                      <Tooltip title="Adding workout calories to today's target is optional and starts off. Choose it in Nutrition. It does not change the saved calorie goal.">
                        <InfoCircleOutlined aria-label="About energy" className="text-slate-400" />
                      </Tooltip>
                    </div>
                    <EnergyBalanceChart days={balance.days} today={todayIso} dailyTarget={dailyTarget} />
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>Future days remain empty until logged.</span>
                    <Link to="/nutrition" className="font-medium text-blue-600">Adjust in Nutrition →</Link>
                  </div>
                </article>
                <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Strength</h2>
                      <p className="mt-0.5 text-xs text-slate-500">Completed sets by muscle group (last 7 days)</p>
                    </div>
                    <Tooltip title="Color is completed strength sets in the last 7 days. A quiet group cools off. It does not mean a muscle grew or shrank.">
                      <InfoCircleOutlined aria-label="About strength" className="text-slate-400" />
                    </Tooltip>
                  </div>
                  <MuscleSilhouette progress={strength} />
                </article>
              </section>

              <SportLevels practice={sports} />
            </div>
          )}
        </motion.div>
      </MotionConfig>

      <BodyProfileModal open={profileOpen} settings={settings} busy={busy} onClose={() => setProfileOpen(false)} onSave={saveProfile} />
    </div>
  );
}
