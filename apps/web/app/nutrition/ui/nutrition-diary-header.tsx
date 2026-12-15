import {
  BookOutlined,
  CopyOutlined,
  LeftOutlined,
  LineChartOutlined,
  RightOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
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
  return (
    <>
      <Flex align="start" justify="space-between" gap={16} wrap>
        <Flex vertical gap={4}>
          <Typography.Title level={2} className="!mb-0">
            Nutrition
          </Typography.Title>
          <Typography.Text type="secondary">
            Track daily calories and macros with fast repeat logging.
          </Typography.Text>
        </Flex>
        <Flex align="center" gap={8} wrap>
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
        </Flex>
      </Flex>

      <Flex align="center" justify="space-between" gap={12}>
        <Button
          icon={<LeftOutlined />}
          disabled={busy}
          aria-label="Previous day"
          onClick={() => onSelectDate(shiftIsoDate(date, -1))}
        />
        <Flex align="center" gap={8}>
          <Typography.Text strong className="!text-base tabular-nums">
            {date === todayIso ? `Today · ${date}` : date}
          </Typography.Text>
          {date !== todayIso ? (
            <Button size="small" disabled={busy} onClick={() => onSelectDate(todayIso)}>
              Today
            </Button>
          ) : null}
        </Flex>
        <Button
          icon={<RightOutlined />}
          disabled={busy}
          aria-label="Next day"
          onClick={() => onSelectDate(shiftIsoDate(date, 1))}
        />
      </Flex>
    </>
  );
}
