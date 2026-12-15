import { CalendarOutlined, CheckCircleOutlined, FireOutlined } from "@ant-design/icons";
import { Flex, Progress, Typography } from "antd";
import { Link } from "react-router";
import type { Habit, Weekday } from "../../habits/domain/habit";
import type { DailyDiary } from "../../nutrition/domain/nutrition";
import type { Task } from "../../tasks/domain/task";
import type { Routine, WorkoutSession } from "../../workouts/domain/workout";
import { plannedWeekdays } from "../../workouts/ui/routine-schedule";
import type { EnergyBalance } from "../../performance/domain/energy-balance";
import { HomeEnergyCard } from "./home-energy-card";
import { HomeHubLink } from "./home-hub-link";
import { HomeNutritionCard } from "./home-nutrition-card";
import { HomeWeekStrip } from "./home-week-strip";
import { HomeWorkoutCard } from "./home-workout-card";

type HomeDashboardProps = {
  userName: string;
  tasksDueToday: Task[];
  pendingTasks: Task[];
  habitsToday: Habit[];
  routines: Routine[];
  routinesToday: Routine[];
  activeSession: WorkoutSession | null;
  completedToday: WorkoutSession[];
  nutritionDiary: DailyDiary;
  energyBalance: EnergyBalance;
  restMarked: boolean;
  busy: boolean;
  onStart: (routineId: number) => void;
  onMarkRest: () => void;
  onClearRest: () => void;
};

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

export function HomeDashboard({
  userName,
  tasksDueToday,
  pendingTasks,
  habitsToday,
  routines,
  routinesToday,
  activeSession,
  completedToday,
  nutritionDiary,
  energyBalance,
  restMarked,
  busy,
  onStart,
  onMarkRest,
  onClearRest,
}: HomeDashboardProps) {
  const now = new Date();
  const weekday = now.getDay() as Weekday;
  const habitsDone = habitsToday.filter((habit) => habit.today_count >= habit.target_per_day);
  const habitTotal = habitsToday.length;
  const habitPct = habitTotal === 0 ? 0 : Math.round((habitsDone.length / habitTotal) * 100);
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <Flex vertical gap={28}>
      <Flex vertical gap={6}>
        <Typography.Title level={2} className="!mb-0 !text-[1.75rem]">
          {greetingForHour(now.getHours())}, {firstName(userName)}
        </Typography.Title>
        <Typography.Text type="secondary">{dateLabel}</Typography.Text>
      </Flex>

      <HomeWeekStrip now={now} weekday={weekday} plannedDays={plannedWeekdays(routines)} />

      <div className="rounded-2xl border border-slate-900/[0.06] bg-white px-5 py-5 shadow-xs">
        <Flex align="center" gap={20}>
          <Progress
            type="circle"
            percent={habitPct}
            size={88}
            strokeColor={habitPct === 100 && habitTotal > 0 ? "#16a34a" : "#007aff"}
            format={() => `${habitsDone.length}/${habitTotal || 0}`}
          />
          <Flex vertical gap={4} className="min-w-0">
            <Typography.Text strong className="!text-base">
              {habitTotal === 0
                ? "No habits due today"
                : habitsDone.length === habitTotal
                  ? "All habits done"
                  : `${habitTotal - habitsDone.length} habit${habitTotal - habitsDone.length === 1 ? "" : "s"} left`}
            </Typography.Text>
            <Typography.Text type="secondary">
              {tasksDueToday.length} task{tasksDueToday.length === 1 ? "" : "s"} due today ·{" "}
              {pendingTasks.length} open overall
            </Typography.Text>
          </Flex>
        </Flex>
      </div>

      <HomeWorkoutCard
        routines={routines}
        routinesToday={routinesToday}
        activeSession={activeSession}
        completedToday={completedToday}
        restMarked={restMarked}
        busy={busy}
        onStart={onStart}
        onMarkRest={onMarkRest}
        onClearRest={onClearRest}
      />

      <HomeNutritionCard diary={nutritionDiary} />
      <HomeEnergyCard balance={energyBalance} />

      <div className="grid gap-4 sm:grid-cols-2">
        <HomeHubLink
          to="/schedule"
          title="Schedule"
          tintClassName="bg-[#eff6ff] text-[#007aff]"
          subtitle={
            tasksDueToday.length > 0
              ? `${tasksDueToday.length} due today`
              : `${pendingTasks.length} open tasks`
          }
          icon={<CalendarOutlined className="!text-xl !text-[#007aff]" />}
        />
        <HomeHubLink
          to="/habits"
          title="Habits"
          tintClassName="bg-[#eff6ff] text-[#007aff]"
          subtitle={
            habitTotal === 0
              ? "Build your routine"
              : `${habitsDone.length} of ${habitTotal} done`
          }
          icon={<CheckCircleOutlined className="!text-xl !text-[#007aff]" />}
        />
      </div>

      {habitsToday.length > 0 ? (
        <Flex vertical gap={12}>
          <Typography.Text strong>Today&apos;s habits</Typography.Text>
          <Flex vertical gap={8}>
            {habitsToday.slice(0, 5).map((habit) => {
              const done = habit.today_count >= habit.target_per_day;
              return (
                <Link
                  key={habit.id}
                  to="/habits"
                  className="flex items-center justify-between rounded-xl border border-slate-900/[0.06] bg-white px-4 py-3 no-underline shadow-xs transition-colors hover:bg-[#eff6ff]/60"
                >
                  <Typography.Text className={done ? "!text-[#94a3b8] line-through" : ""}>
                    {habit.title}
                  </Typography.Text>
                  <Flex align="center" gap={8}>
                    {habit.current_streak > 0 ? (
                      <Typography.Text type="secondary" className="!text-xs tabular-nums">
                        <FireOutlined className="!text-[#f59e0b]" /> {habit.current_streak}
                      </Typography.Text>
                    ) : null}
                    <Typography.Text type="secondary" className="!text-xs tabular-nums">
                      {habit.today_count}/{habit.target_per_day}
                    </Typography.Text>
                  </Flex>
                </Link>
              );
            })}
          </Flex>
        </Flex>
      ) : null}
    </Flex>
  );
}
