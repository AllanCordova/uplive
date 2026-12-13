import { Button, Card, Flex, Typography } from "antd";
import type { WorkoutSession } from "../domain/workout";

type WorkoutTodayBannerProps = {
  active: WorkoutSession | null;
  restToday: boolean;
  hasCompletedToday: boolean;
  busy: boolean;
  onContinue: (sessionId: number) => void;
  onToggleRest: () => void;
};

export function WorkoutTodayBanner({
  active,
  restToday,
  hasCompletedToday,
  busy,
  onContinue,
  onToggleRest,
}: WorkoutTodayBannerProps) {
  if (active) {
    return (
      <Card className="shadow-sm">
        <Flex align="center" justify="space-between" gap={12} wrap>
          <div>
            <Typography.Text strong>Session in progress</Typography.Text>
            <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
              {active.name} · {active.occurred_on}
            </Typography.Paragraph>
          </div>
          <Button type="primary" onClick={() => onContinue(active.id)}>
            Continue workout
          </Button>
        </Flex>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm">
      <Flex align="center" justify="space-between" gap={12} wrap>
        <div>
          <Typography.Text strong>{restToday ? "Rest day" : "Today"}</Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
            {restToday
              ? "Rest is marked for today. Start a session to clear it."
              : hasCompletedToday
                ? "Today already has a completed session."
                : "Start a planned routine or mark today as rest."}
          </Typography.Paragraph>
        </div>
        {!hasCompletedToday ? (
          <Button disabled={busy} onClick={onToggleRest}>
            {restToday ? "Undo rest" : "Mark rest"}
          </Button>
        ) : null}
      </Flex>
    </Card>
  );
}
