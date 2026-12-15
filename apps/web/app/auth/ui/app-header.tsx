import { UserOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Typography } from "antd";
import { Link, useLocation, useNavigate } from "react-router";
import { UpliveLogo } from "../../components/uplive-logo";
import type { User } from "../domain/user";
import { authGateway } from "../composition";
import { MobileTabBar } from "./mobile-tab-bar";

const NAV_ITEMS = [
  { to: "/", label: "Home", match: (path: string) => path === "/" },
  { to: "/schedule", label: "Schedule", match: (path: string) => path.startsWith("/schedule") },
  { to: "/habits", label: "Habits", match: (path: string) => path.startsWith("/habits") },
  { to: "/workouts", label: "Workouts", match: (path: string) => path.startsWith("/workouts") },
  { to: "/nutrition", label: "Nutrition", match: (path: string) => path.startsWith("/nutrition") },
  { to: "/performance", label: "Performance", match: (path: string) => path.startsWith("/performance") },
] as const;

type AppHeaderProps = {
  user: User;
};

export function AppHeader({ user }: AppHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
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
      <header className="sticky top-0 z-30 w-full border-b border-slate-900/[0.06] bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" className="shrink-0 no-underline md:hidden" aria-label="upLive home">
              <UpliveLogo size={26} showWordmark />
            </Link>
            <Link to="/" className="hidden shrink-0 no-underline md:inline-flex" aria-label="upLive home">
              <UpliveLogo size={28} showWordmark={false} />
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {NAV_ITEMS.map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    style={{
                      color: active ? "#007aff" : "#64748b",
                      backgroundColor: active ? "#eff6ff" : undefined,
                    }}
                    className={
                      active
                        ? "rounded-full px-3.5 py-1.5 text-sm font-semibold no-underline transition-colors"
                        : "rounded-full px-3.5 py-1.5 text-sm font-medium no-underline transition-colors hover:bg-slate-100/80"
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
              to="/profile"
              className="group hidden max-w-[10rem] items-center gap-2 rounded-full px-1.5 py-1 no-underline transition-colors hover:bg-slate-100/80 md:inline-flex md:max-w-[14rem]"
            >
              <Avatar size="small" icon={<UserOutlined />} className="!bg-[#007aff]" />
              <Typography.Text className="!max-w-[10rem] truncate !font-medium !text-[#0f172a]">
                {user.name}
              </Typography.Text>
            </Link>
            <Button
              type="link"
              onClick={confirmSignOut}
              className="!px-1 !text-[#64748b] hover:!text-[#0f172a]"
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}
