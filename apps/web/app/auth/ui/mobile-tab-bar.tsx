import { CircleCheck, Dumbbell, Ellipsis, House, Utensils } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { MobileMoreSheet } from "./mobile-more-sheet";

const PRIMARY_TABS = [
  {
    to: "/",
    label: "Home",
    Icon: House,
    match: (path: string) => path === "/",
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
] as const;

const MORE_PREFIXES = ["/schedule", "/profile", "/settings", "/change-password", "/teacher"];

type MobileTabBarProps = {
  userName?: string;
  isTeacher?: boolean;
  onSignOut?: () => void;
};

export function MobileTabBar({ userName, isTeacher = false, onSignOut }: MobileTabBarProps) {
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = moreOpen || MORE_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--gold-line)] bg-[var(--sky)]/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:hidden"
      >
        <div className="mx-auto grid min-h-[62px] max-w-lg grid-cols-5 items-center px-1">
          {PRIMARY_TABS.map(({ to, label, Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className="flex h-full min-h-11 w-full min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1.5 no-underline"
              >
                <span
                  className={
                    active
                      ? "flex items-center justify-center rounded-full bg-[rgba(198,161,90,0.18)] px-3 py-1 text-[#e0c17a]"
                      : "flex items-center justify-center px-3 py-1 text-[#b7b1a6]"
                  }
                >
                  <Icon size={19} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                </span>
                <span
                  className={
                    active
                      ? "w-full truncate text-center font-serif text-[11px] font-semibold leading-none tracking-wide text-[#e0c17a]"
                      : "w-full truncate text-center text-[11px] font-medium leading-none text-[#b7b1a6]"
                  }
                >
                  {label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-label="More"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
            className="flex h-full min-h-11 w-full min-w-0 flex-col items-center justify-center gap-0.5 border-0 bg-transparent px-1 py-1.5"
          >
            <span
              className={
                moreActive
                  ? "flex items-center justify-center rounded-full bg-[rgba(198,161,90,0.18)] px-3 py-1 text-[#e0c17a]"
                  : "flex items-center justify-center px-3 py-1 text-[#b7b1a6]"
              }
            >
              <Ellipsis size={19} strokeWidth={moreActive ? 2.25 : 1.75} aria-hidden />
            </span>
            <span
              className={
                moreActive
                  ? "w-full truncate text-center font-serif text-[11px] font-semibold leading-none tracking-wide text-[#e0c17a]"
                  : "w-full truncate text-center text-[11px] font-medium leading-none text-[#b7b1a6]"
              }
            >
              More
            </span>
          </button>
        </div>
      </nav>
      <MobileMoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        userName={userName}
        isTeacher={isTeacher}
        onSignOut={onSignOut}
      />
    </>
  );
}
