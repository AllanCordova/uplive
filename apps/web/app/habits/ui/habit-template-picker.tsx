import {
  BookOutlined,
  CoffeeOutlined,
  ReadOutlined,
  SmileOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Button, Card, Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { WEEKDAY_LABELS, type Weekday } from "../domain/habit";
import {
  HABIT_TEMPLATES,
  templateAlreadyAdded,
  type HabitTemplate,
} from "../domain/habit-templates";

const TEMPLATE_ICONS: Record<string, ReactNode> = {
  pray: <SmileOutlined />,
  study: <ReadOutlined />,
  water: <CoffeeOutlined />,
  read: <BookOutlined />,
  walk: <ThunderboltOutlined />,
  workout: <TrophyOutlined />,
};

type HabitTemplatePickerProps = {
  existingTitles: string[];
  onChoose: (template: HabitTemplate) => void;
};

export function HabitTemplatePicker({ existingTitles, onChoose }: HabitTemplatePickerProps) {
  return (
    <Card title="Ready habits" className="shadow-sm">
      <Typography.Paragraph type="secondary" className="!mt-0">
        Choose a ready habit to fill the form, then adjust it before saving.
      </Typography.Paragraph>
      <Flex vertical gap={12}>
        {HABIT_TEMPLATES.map((template) => {
          const added = templateAlreadyAdded(existingTitles, template);
          return (
            <Flex
              key={template.id}
              align="center"
              gap={12}
              className="rounded-2xl border border-black/5 bg-white px-3 py-3 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f7fc] text-lg text-[#1677ff]">
                {TEMPLATE_ICONS[template.id]}
              </span>
              <div className="min-w-0 flex-1">
                <Typography.Text strong className="!block">
                  {template.title}
                </Typography.Text>
                <Typography.Text type="secondary" className="!text-xs">
                  {(template.schedule_days as Weekday[]).map((day) => WEEKDAY_LABELS[day]).join(", ")}
                </Typography.Text>
              </div>
              <Button type={added ? "default" : "primary"} disabled={added} onClick={() => onChoose(template)}>
                {added ? "Added" : "Choose"}
              </Button>
            </Flex>
          );
        })}
      </Flex>
    </Card>
  );
}
