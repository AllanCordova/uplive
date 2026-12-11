import { CalendarOutlined, CheckCircleOutlined, FireOutlined } from "@ant-design/icons";
import { Flex, Progress, Typography } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Habit, Weekday } from "../../habits/domain/habit";
import { WEEKDAY_LABELS, WEEKDAYS } from "../../habits/domain/habit";
import type { Task } from "../../tasks/domain/task";

type HomeDashboardProps = {
  userName: string;
  tasksDueToday: Task[];
  pendingTasks: Task[];
  habitsToday: Habit[];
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

      <div className="grid grid-cols-7 gap-2">
        {WEEKDAYS.map((day) => {
          const active = day === weekday;
          return (
            <div
              key={day}
              className={
                active
                  ? "rounded-2xl bg-[#e6f4ff] px-1 py-3 text-center"
                  : "rounded-2xl px-1 py-3 text-center"
              }
            >
              <div
                className={`text-xs ${active ? "font-semibold text-[#1677ff]" : "text-[rgba(0,0,0,0.45)]"}`}
              >
                {WEEKDAY_LABELS[day]}
              </div>
              <div
                className={`mt-1 text-sm ${active ? "font-semibold text-[#1677ff]" : "text-[rgba(0,0,0,0.88)]"}`}
              >
                {weekDayDate(now, day)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white px-5 py-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <Flex align="center" gap={20}>
          <Progress
            type="circle"
            percent={habitPct}
            size={88}
            strokeColor="#69b1ff"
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

      <div className="grid gap-4 sm:grid-cols-2">
        <HubLink
          to="/schedule"
          title="Schedule"
          subtitle={
            tasksDueToday.length > 0
              ? `${tasksDueToday.length} due today`
              : `${pendingTasks.length} open tasks`
          }
          icon={<CalendarOutlined className="!text-xl !text-[#69b1ff]" />}
        />
        <HubLink
          to="/habits"
          title="Habits"
          subtitle={
            habitTotal === 0
              ? "Build your routine"
              : `${habitsDone.length} of ${habitTotal} done`
          }
          icon={<CheckCircleOutlined className="!text-xl !text-[#69b1ff]" />}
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
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 no-underline shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f0f7fc]"
                >
                  <Typography.Text className={done ? "!text-[rgba(0,0,0,0.45)] line-through" : ""}>
                    {habit.title}
                  </Typography.Text>
                  <Flex align="center" gap={8}>
                    {habit.current_streak > 0 ? (
                      <Typography.Text type="secondary" className="!text-xs">
                        <FireOutlined /> {habit.current_streak}
                      </Typography.Text>
                    ) : null}
                    <Typography.Text type="secondary" className="!text-xs">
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

function HubLink({
  to,
  title,
  subtitle,
  icon,
}: {
  to: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="flex items-start gap-3 rounded-2xl bg-white px-5 py-5 !text-[rgba(0,0,0,0.88)] no-underline shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f0f7fc]"
      style={{ color: "rgba(0,0,0,0.88)" }}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f4ff]">
        {icon}
      </div>
      <Flex vertical gap={2} className="min-w-0">
        <Typography.Text strong className="!text-base !text-[rgba(0,0,0,0.88)]">
          {title}
        </Typography.Text>
        <Typography.Text type="secondary">{subtitle}</Typography.Text>
      </Flex>
    </Link>
  );
}

/** Calendar day-of-month for a weekday in the same week as `anchor`. */
function weekDayDate(anchor: Date, weekday: Weekday) {
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - anchor.getDay() + weekday);
  return start.getDate();
}
