import { Typography } from "antd";
import type { ReactNode } from "react";
import { BackButton } from "./back-button";

type PageHeaderBack = {
  to?: string;
  fallbackTo?: string;
  onClick?: () => void;
  label?: string;
};

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  level?: 2 | 3;
  back?: PageHeaderBack;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  title,
  subtitle,
  level = 2,
  back,
  actions,
  className,
}: PageHeaderProps) {
  const wrapperClass = ["mb-5 flex items-start justify-between gap-3 md:mb-8", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClass}>
      <div className="flex min-w-0 flex-1 items-start gap-2">
        {back ? (
          <div className="-ml-2 -mt-0.5 shrink-0">
            <BackButton
              to={back.to}
              fallbackTo={back.fallbackTo}
              onClick={back.onClick}
              label={back.label ?? "Back"}
              compact
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <Typography.Title
            level={level}
            className="!mb-0 !text-2xl !leading-tight sm:!text-[1.875rem]"
          >
            {title}
          </Typography.Title>
          {subtitle ? (
            <Typography.Paragraph type="secondary" className="!mb-0 !mt-1 !text-sm">
              {subtitle}
            </Typography.Paragraph>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2 pt-0.5">{actions}</div>
      ) : null}
    </div>
  );
}
