import { UserOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Typography } from "antd";
import { Settings } from "lucide-react";
import { Link, useLocation, useNavigate, useRevalidator } from "react-router";
import { UpliveLogo } from "../../components/uplive-logo";
import { isTeacher, type User } from "../domain/user";
import { authGateway } from "../composition";
import { ObjectivesGate } from "../../objectives/ui/objectives-gate";
import { MobileTabBar } from "./mobile-tab-bar";

const NAV_ITEMS = [
  { to: "/", label: "Home", match: (path: string) => path === "/" },
  { to: "/schedule", label: "Schedule", match: (path: string) => path.startsWith("/schedule") },
  { to: "/habits", label: "Habits", match: (path: string) => path.startsWith("/habits") },
  { to: "/workouts", label: "Workouts", match: (path: string) => path.startsWith("/workouts") },
  { to: "/nutrition", label: "Nutrition", match: (path: string) => path.startsWith("/nutrition") },
] as const;

const TEACHER_NAV = {
  to: "/teacher",
  label: "Teacher",
  match: (path: string) => path.startsWith("/teacher"),
} as const;

type AppHeaderProps = {
  user: User;
};

export function AppHeader({ user }: AppHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const revalidator = useRevalidator();
  const { modal } = App.useApp();

  function confirmSignOut() {
    modal.confirm({
      title: "Sign out?",
      content: `Sign out of upLive as ${user.name}?`,
      okText: "Sign out",
      cancelText: "Cancel",
      onOk: async () => {
        await authGateway.signOut();
        navigate("/sign-in");
      },
    });
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-[var(--gold-line)] bg-[var(--sky)]/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" className="shrink-0 no-underline md:hidden" aria-label="upLive home">
              <UpliveLogo size={26} showWordmark tone="night" />
            </Link>
            <Link to="/" className="hidden shrink-0 no-underline md:inline-flex" aria-label="upLive home">
              <UpliveLogo size={28} showWordmark={false} tone="night" />
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {(isTeacher(user) ? [...NAV_ITEMS, TEACHER_NAV] : NAV_ITEMS).map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    style={{
                      color: active ? "var(--cream)" : "#b7b1a6",
                      backgroundColor: active ? "rgba(198, 161, 90, 0.18)" : undefined,
                      boxShadow: active ? "inset 0 0 0 1px var(--gold-line)" : undefined,
                    }}
                    className={
                      active
                        ? "rounded-full px-3.5 py-1.5 font-serif text-sm font-semibold tracking-wide no-underline transition-colors"
                        : "rounded-full px-3.5 py-1.5 text-sm font-medium no-underline transition-colors hover:bg-white/5"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/settings/personal-information"
              aria-label={user.name}
              className="group inline-flex max-w-[10rem] items-center gap-2 rounded-full px-1.5 py-1 no-underline transition-colors hover:bg-white/5 md:max-w-[14rem]"
            >
              <Avatar size="small" icon={<UserOutlined />} className="!bg-[#8a6232]" />
              <Typography.Text className="!hidden !max-w-[10rem] truncate !font-medium !text-[#f4efe4] md:!inline">
                {user.name}
              </Typography.Text>
            </Link>
            <Link
              to="/settings"
              aria-label="Settings"
              aria-current={location.pathname.startsWith("/settings") ? "page" : undefined}
              style={location.pathname.startsWith("/settings") ? {
                color: "var(--cream)",
                backgroundColor: "rgba(198, 161, 90, 0.18)",
                boxShadow: "inset 0 0 0 1px var(--gold-line)",
              } : undefined}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-[#b7b1a6] no-underline transition-colors hover:bg-white/5 hover:text-[#f4efe4] md:inline-flex"
            >
              <Settings size={18} aria-hidden />
            </Link>
            <Button
              type="link"
              onClick={confirmSignOut}
              className="!hidden !px-1 !text-[#b7b1a6] hover:!text-[#f4efe4] md:!inline-flex"
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <MobileTabBar userName={user.name} isTeacher={isTeacher(user)} onSignOut={confirmSignOut} />
      <ObjectivesGate onApplied={() => void revalidator.revalidate()} />
    </>
  );
}
