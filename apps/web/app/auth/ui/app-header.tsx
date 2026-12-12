import { UserOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Typography } from "antd";
import { Link, useLocation, useNavigate } from "react-router";
import { UpliveLogo } from "../../components/uplive-logo";
import type { User } from "../domain/user";
import { authGateway } from "../composition";

const NAV_ITEMS = [
  { to: "/", label: "Home", match: (path: string) => path === "/" },
  { to: "/schedule", label: "Schedule", match: (path: string) => path.startsWith("/schedule") },
  { to: "/habits", label: "Habits", match: (path: string) => path.startsWith("/habits") },
  { to: "/workouts", label: "Workouts", match: (path: string) => path.startsWith("/workouts") },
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
    <header className="w-full border-b border-[rgba(0,0,0,0.06)] bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link to="/" className="shrink-0 no-underline" aria-label="upLive home">
            <UpliveLogo size={28} showWordmark={false} />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  style={{ color: active ? "#69b1ff" : "rgba(0,0,0,0.55)" }}
                  className={
                    active
                      ? "rounded-full !bg-[#e6f4ff] px-3 py-1.5 text-sm font-medium !text-[#69b1ff] no-underline transition-colors hover:!text-[#4096ff]"
                      : "rounded-full px-3 py-1.5 text-sm !text-[rgba(0,0,0,0.55)] no-underline transition-colors hover:!bg-[#e6f4ff] hover:!text-[#69b1ff]"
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
            className="group inline-flex max-w-[10rem] items-center gap-2 rounded-full px-1.5 py-1 no-underline transition-colors hover:bg-[#e6f4ff] sm:max-w-[14rem]"
          >
            <Avatar size="small" icon={<UserOutlined />} className="!bg-[#69b1ff]" />
            <Typography.Text className="!hidden !max-w-[10rem] truncate !text-[rgba(0,0,0,0.75)] transition-colors group-hover:!text-[#69b1ff] sm:!inline">
              {user.name}
            </Typography.Text>
          </Link>
          <Button
            type="link"
            onClick={confirmSignOut}
            className="!px-1 !text-[rgba(0,0,0,0.55)] hover:!text-[#69b1ff]"
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
