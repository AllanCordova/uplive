import {
  BookOutlined,
  CopyOutlined,
  LeftOutlined,
  LineChartOutlined,
  RightOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import { PageHeader } from "../../components/page-header";
import { shiftIsoDate } from "./use-nutrition-diary";

type NutritionDiaryHeaderProps = {
  date: string;
  todayIso: string;
  busy: boolean;
  onOpenWeight: () => void;
  onOpenSavedMeals: () => void;
  onOpenLibrary: () => void;
  onCopyPreviousDay: () => void;
  onSelectDate: (date: string) => void;
};

export function NutritionDiaryHeader({
  date,
  todayIso,
  busy,
  onOpenWeight,
  onOpenSavedMeals,
  onOpenLibrary,
  onCopyPreviousDay,
  onSelectDate,
}: NutritionDiaryHeaderProps) {
  const menuItems: ActionMenuItem[] = [
    {
      key: "weight",
      label: "Weight & check-in",
      icon: <LineChartOutlined />,
      onClick: onOpenWeight,
    },
    {
      key: "saved-meals",
      label: "Saved meals",
      icon: <BookOutlined />,
      onClick: onOpenSavedMeals,
    },
    {
      key: "food-library",
      label: "Food library",
      icon: <UnorderedListOutlined />,
      onClick: onOpenLibrary,
    },
    {
      key: "copy-previous",
      label: "Copy previous day",
      icon: <CopyOutlined />,
      disabled: busy,
      onClick: onCopyPreviousDay,
    },
  ];

  return (
    <>
      <PageHeader
        className="!mb-0"
        title="Nutrition"
        subtitle="Track daily calories and macros with fast repeat logging."
        actions={
          <>
            <div className="hidden flex-wrap items-center gap-2 md:flex">
              <Button icon={<LineChartOutlined />} onClick={onOpenWeight}>
                Weight & check-in
              </Button>
              <Button icon={<BookOutlined />} onClick={onOpenSavedMeals}>
                Saved meals
              </Button>
              <Button icon={<UnorderedListOutlined />} onClick={onOpenLibrary}>
                Food library
              </Button>
              <Button icon={<CopyOutlined />} disabled={busy} onClick={onCopyPreviousDay}>
                Copy previous day
              </Button>
            </div>
            <div className="md:hidden">
              <ActionMenu ariaLabel="Nutrition actions" items={menuItems} />
            </div>
          </>
        }
      />

      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#8a6232]/20 bg-[#f7f3ea] px-2 py-1.5 shadow-xs">
        <Button
          type="text"
          icon={<LeftOutlined />}
          disabled={busy}
          aria-label="Previous day"
          onClick={() => onSelectDate(shiftIsoDate(date, -1))}
        />
        <Flex align="center" gap={8} className="min-w-0">
          <Typography.Text strong className="truncate !text-sm tabular-nums sm:!text-base">
            {date === todayIso ? `Today · ${date}` : date}
          </Typography.Text>
          {date !== todayIso ? (
            <Button size="small" disabled={busy} onClick={() => onSelectDate(todayIso)}>
              Today
            </Button>
          ) : null}
        </Flex>
        <Button
          type="text"
          icon={<RightOutlined />}
          disabled={busy}
          aria-label="Next day"
          onClick={() => onSelectDate(shiftIsoDate(date, 1))}
        />
      </div>
    </>
  );
}
