import { HeartOutlined, ThunderboltOutlined, TrophyOutlined } from "@ant-design/icons";
import type { ReactNode } from "react";
import { ACTIVITY_KIND_LABELS, ACTIVITY_KINDS, type ActivityKind } from "../domain/workout";

const ICONS: Record<ActivityKind, ReactNode> = {
  strength: <ThunderboltOutlined />,
  cardio: <HeartOutlined />,
  sport: <TrophyOutlined />,
};

export const ACTIVITY_KIND_OPTIONS = ACTIVITY_KINDS.map((kind) => ({
  value: kind,
  label: (
    <span className="inline-flex items-center gap-1.5 px-0.5">
      {ICONS[kind]}
      {ACTIVITY_KIND_LABELS[kind]}
    </span>
  ),
}));
