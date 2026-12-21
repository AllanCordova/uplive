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
  tintClassName = "bg-[#f6efe2] text-[#8a6232]",
}: HomeHubLinkProps) {
  return (
    <Link
      to={to}
      className="flex items-start gap-2.5 rounded-2xl border border-slate-900/[0.06] bg-white px-3.5 py-3.5 !text-[#0f172a] no-underline shadow-[0_8px_24px_-12px_rgba(28,25,21,0.18)] sm:gap-3 sm:px-5 sm:py-5"
      style={{ color: "#0f172a" }}
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${tintClassName}`}>
        {icon}
      </div>
      <Flex vertical gap={2} className="min-w-0 flex-1">
        <Typography.Text strong className="truncate !text-sm !text-[#0f172a] sm:!text-base">
          {title}
        </Typography.Text>
        <Typography.Text type="secondary" className="truncate !text-xs sm:!text-sm">
          {subtitle}
        </Typography.Text>
      </Flex>
    </Link>
  );
}
