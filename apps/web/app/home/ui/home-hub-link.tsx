import { Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router";

type HomeHubLinkProps = {
  to: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
};

export function HomeHubLink({ to, title, subtitle, icon }: HomeHubLinkProps) {
  return (
    <Link
      to={to}
      className="flex items-start gap-3 rounded-2xl bg-white px-5 py-5 !text-[rgba(0,0,0,0.88)] no-underline shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f0f7fc]"
      style={{ color: "rgba(0,0,0,0.88)" }}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f4ff]">
        {icon}
      </div>
      <Flex vertical gap={2} className="min-w-0 flex-1">
        <Typography.Text strong className="!text-base !text-[rgba(0,0,0,0.88)]">
          {title}
        </Typography.Text>
        <Typography.Text type="secondary">{subtitle}</Typography.Text>
      </Flex>
    </Link>
  );
}
