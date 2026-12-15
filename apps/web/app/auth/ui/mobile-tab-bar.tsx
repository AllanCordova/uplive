import { Activity, CalendarDays, CircleCheck, Dumbbell, House, User, Utensils } from "lucide-react";
import { Link, useLocation } from "react-router";

const MOBILE_TABS = [
  {
    to: "/",
    label: "Home",
    Icon: House,
    match: (path: string) => path === "/",
  },
  {
    to: "/schedule",
    label: "Schedule",
    Icon: CalendarDays,
    match: (path: string) => path.startsWith("/schedule"),
  },
  {
    to: "/habits",
    label: "Habits",
    Icon: CircleCheck,
    match: (path: string) => path.startsWith("/habits"),
  },
  {
    to: "/workouts",
    label: "Workouts",
    Icon: Dumbbell,
    match: (path: string) => path.startsWith("/workouts"),
  },
  {
    to: "/nutrition",
    label: "Nutrition",
    Icon: Utensils,
    match: (path: string) => path.startsWith("/nutrition"),
  },
  {
    to: "/performance",
    label: "Performance",
    Icon: Activity,
    match: (path: string) => path.startsWith("/performance"),
  },
  {
    to: "/profile",
    label: "Profile",
    Icon: User,
    match: (path: string) => path.startsWith("/profile") || path.startsWith("/change-password"),
  },
] as const;

export function MobileTabBar() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-900/[0.08] bg-white/85 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid min-h-[60px] max-w-lg grid-cols-7 items-center px-1">
        {MOBILE_TABS.map(({ to, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 no-underline transition-transform active:scale-95"
            >
              <span
                className={
                  active
                    ? "flex items-center justify-center rounded-full bg-[#eff6ff] px-2.5 py-1 text-[#007aff]"
                    : "flex items-center justify-center px-2.5 py-1 text-[#64748b]"
                }
              >
                <Icon size={19} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
              </span>
              <span
                className={
                  active
                    ? "text-[10px] font-semibold leading-none text-[#007aff]"
                    : "text-[10px] font-medium leading-none text-[#64748b]"
                }
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
