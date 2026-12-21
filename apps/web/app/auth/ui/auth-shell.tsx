import { Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { BackButton } from "../../components/back-button";

export function AuthShell({
  title,
  subtitle,
  children,
  backTo,
  onBack,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  backTo?: string;
  onBack?: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <Flex vertical gap={8} className="mb-8">
        <Typography.Text
          type="secondary"
          className="!text-xs !font-semibold !tracking-[0.12em] !uppercase"
        >
          upLive
        </Typography.Text>
        <div className="flex items-center gap-2">
          {(backTo || onBack) ? (
            <div className="-ml-2 shrink-0">
              <BackButton to={backTo} onClick={onBack} compact />
            </div>
          ) : null}
          <Typography.Title level={2} className="!mb-0">
            {title}
          </Typography.Title>
        </div>
        <Typography.Paragraph type="secondary" className="!mb-0">
          {subtitle}
        </Typography.Paragraph>
      </Flex>
      {children}
    </main>
  );
}
