import { UserOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Typography } from "antd";
import { Link, useNavigate } from "react-router";
import type { User } from "../domain/user";
import { authGateway } from "../composition";

type AppHeaderProps = {
  user: User;
};

export function AppHeader({ user }: AppHeaderProps) {
  const navigate = useNavigate();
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
    <header className="w-full bg-white shadow-[0_1px_0_rgba(0,0,0,0.06)]">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-6">
        <Link
          to="/"
          className="shrink-0 text-sm font-semibold tracking-[0.12em] uppercase text-[#22c55e] no-underline transition-colors hover:text-[#16a34a]"
        >
          upLive
        </Link>
        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/profile"
            className="group inline-flex items-center gap-2 rounded-full bg-[#f5f5f5] px-2 py-1 no-underline transition-colors hover:bg-[#f6ffed]"
          >
            <Avatar
              size="small"
              icon={<UserOutlined />}
              className="!bg-[#22c55e]"
            />
            <Typography.Text className="!max-w-[12rem] truncate !text-[rgba(0,0,0,0.88)] transition-colors group-hover:!text-[#22c55e]">
              {user.name}
            </Typography.Text>
          </Link>
          <Button
            type="link"
            onClick={confirmSignOut}
            className="!px-0 !text-[rgba(0,0,0,0.65)] hover:!text-[#22c55e]"
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
