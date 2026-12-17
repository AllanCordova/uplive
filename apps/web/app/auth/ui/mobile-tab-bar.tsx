import { CalendarDays, CircleCheck, Dumbbell, House, User, Utensils } from "lucide-react";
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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--gold-line)] bg-[var(--sky)]/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid min-h-[60px] max-w-lg grid-cols-7 items-center px-1">
        {MOBILE_TABS.map(({ to, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className="flex h-full min-h-11 w-full min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 no-underline"
            >
              <span
                className={
                  active
                    ? "flex items-center justify-center rounded-full bg-[rgba(198,161,90,0.18)] px-2.5 py-1 text-[#e0c17a]"
                    : "flex items-center justify-center px-2.5 py-1 text-[#b7b1a6]"
                }
              >
                <Icon size={19} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
              </span>
              <span
                className={
                  active
                    ? "w-full truncate text-center font-serif text-[10px] font-semibold leading-none tracking-wide text-[#e0c17a]"
                    : "w-full truncate text-center text-[10px] font-medium leading-none text-[#b7b1a6]"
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
