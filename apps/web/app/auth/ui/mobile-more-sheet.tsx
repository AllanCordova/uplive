import { Button, Drawer, Typography } from "antd";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  History,
  LogOut,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";

type MobileMoreSheetProps = {
  open: boolean;
  onClose: () => void;
  userName?: string;
  isTeacher?: boolean;
  onSignOut?: () => void;
};

type SheetLinkItem = {
  to: string;
  title: string;
  description: string;
  Icon: LucideIcon;
};

const GROUPS: ReadonlyArray<{ heading: string; items: readonly SheetLinkItem[] }> = [
  {
    heading: "Daily",
    items: [
      {
        to: "/schedule",
        title: "Schedule",
        description: "Tasks, due dates, and priorities",
        Icon: CalendarDays,
      },
    ],
  },
  {
    heading: "Workouts",
    items: [
      {
        to: "/workouts/exercises",
        title: "Exercise library",
        description: "Browse demos and custom movements",
        Icon: BookOpen,
      },
      {
        to: "/workouts/history",
        title: "Session history",
        description: "Review past completed workouts",
        Icon: History,
      },
    ],
  },
  {
    heading: "Account",
    items: [
      {
        to: "/settings",
        title: "Settings",
        description: "Personal information and account",
        Icon: Settings,
      },
    ],
  },
];

export function MobileMoreSheet({ open, onClose, userName, isTeacher = false, onSignOut }: MobileMoreSheetProps) {
  const groups = isTeacher
    ? [
        ...GROUPS,
        {
          heading: "Teacher",
          items: [
            {
              to: "/teacher",
              title: "Teacher",
              description: "Build workouts for other people",
              Icon: GraduationCap,
            },
          ],
        },
      ]
    : GROUPS;
  return (
    <Drawer
      title={userName ? `Menu · ${userName}` : "Menu"}
      placement="bottom"
      size="auto"
      open={open}
      onClose={onClose}
      destroyOnHidden
      styles={{
        body: {
          maxHeight: "82dvh",
          paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))",
        },
      }}
    >
      <div className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.heading} className="flex flex-col gap-2">
            <Typography.Text
              type="secondary"
              className="!px-1 !text-[11px] !font-semibold !tracking-wider !uppercase"
            >
              {group.heading}
            </Typography.Text>
            <div className="flex flex-col gap-1.5">
              {group.items.map(({ to, title, description, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={onClose}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e4d9c4] bg-white/80 px-3.5 py-2.5 !text-[#1c1915] no-underline transition-colors active:bg-[#f6efe2]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6efe2] text-[#8a6232]">
                      <Icon size={18} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <Typography.Text strong className="!block truncate !text-sm !text-[#1c1915]">
                        {title}
                      </Typography.Text>
                      <Typography.Text type="secondary" className="!block truncate !text-xs">
                        {description}
                      </Typography.Text>
                    </div>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-[#6b645b]" aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        ))}

        {onSignOut ? (
          <Button
            danger
            block
            size="large"
            icon={<LogOut size={16} />}
            className="mt-1"
            onClick={() => {
              onClose();
              onSignOut();
            }}
          >
            Sign out
          </Button>
        ) : null}
      </div>
    </Drawer>
  );
}
