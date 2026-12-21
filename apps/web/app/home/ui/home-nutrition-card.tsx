import { Button, Flex, Progress, Typography } from "antd";
import { Utensils } from "lucide-react";
import { Link } from "react-router";
import type { DailyDiary } from "../../nutrition/domain/nutrition";

type HomeNutritionCardProps = {
  diary: DailyDiary;
};

export function HomeNutritionCard({ diary }: HomeNutritionCardProps) {
  const consumed = Math.round(diary.totals.calories);
  const target = diary.displayed_calories_target;
  const remaining = target - consumed;
  const percent = target > 0 ? Math.min(100, Math.round((consumed / target) * 100)) : 0;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Typography.Text strong>Today&apos;s nutrition</Typography.Text>
        <Link to="/nutrition">
          <Button>Open diary</Button>
        </Link>
      </Flex>

      <Link
        to="/nutrition"
        className="block rounded-2xl border border-slate-900/[0.06] bg-white px-4 py-3.5 no-underline shadow-xs transition-colors hover:bg-[#f6efe2]/40 sm:px-5 sm:py-4"
      >
        <Flex vertical gap={12}>
          <Flex align="center" justify="space-between" gap={12} wrap>
            <Flex align="center" gap={12} className="min-w-0 flex-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f6efe2] text-[#8a6232]">
                <Utensils size={20} strokeWidth={1.9} aria-hidden />
              </div>
              <div className="min-w-0">
                <Typography.Text strong className="!block !text-base tabular-nums">
                  {consumed} / {target} kcal
                </Typography.Text>
                <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                  {remaining >= 0
                    ? `${remaining} kcal remaining`
                    : `+${Math.abs(remaining)} kcal over target`}
                </Typography.Text>
              </div>
            </Flex>
            <Typography.Text type="secondary" className="shrink-0 !text-xs tabular-nums">
              {diary.entries.length} {diary.entries.length === 1 ? "item" : "items"} logged
            </Typography.Text>
          </Flex>

          <Progress
            percent={percent}
            showInfo={false}
            strokeColor={consumed >= target && target > 0 ? "#16a34a" : "#8a6232"}
            railColor="#eef2f6"
            size={{ height: 8 }}
          />

          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <Typography.Text type="secondary" className="truncate !text-xs">
              Protein{" "}
              <strong className="text-[#0f172a]">
                {Math.round(diary.totals.protein_g)}/{Math.round(diary.goal.protein_target_g)}g
              </strong>
            </Typography.Text>
            <Typography.Text type="secondary" className="truncate text-center !text-xs">
              Carbs{" "}
              <strong className="text-[#0f172a]">
                {Math.round(diary.totals.carbs_g)}/{Math.round(diary.goal.carbs_target_g)}g
              </strong>
            </Typography.Text>
            <Typography.Text type="secondary" className="truncate text-right !text-xs">
              Fat{" "}
              <strong className="text-[#0f172a]">
                {Math.round(diary.totals.fat_g)}/{Math.round(diary.goal.fat_target_g)}g
              </strong>
            </Typography.Text>
          </div>
        </Flex>
      </Link>
    </Flex>
  );
}
