import { Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router";

type HomeHubLinkProps = {
  to: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  tintClassName?: string;
};

export function HomeHubLink({
  to,
  title,
  subtitle,
  icon,
  tintClassName = "bg-[#eff6ff] text-[#007aff]",
}: HomeHubLinkProps) {
  return (
    <Link
      to={to}
      className="flex items-start gap-3 rounded-2xl border border-slate-900/[0.06] bg-white px-5 py-5 !text-[#0f172a] no-underline shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
      style={{ color: "#0f172a" }}
    >
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tintClassName}`}>
        {icon}
      </div>
      <Flex vertical gap={2} className="min-w-0 flex-1">
        <Typography.Text strong className="!text-base !text-[#0f172a]">
          {title}
        </Typography.Text>
        <Typography.Text type="secondary">{subtitle}</Typography.Text>
      </Flex>
    </Link>
  );
}
