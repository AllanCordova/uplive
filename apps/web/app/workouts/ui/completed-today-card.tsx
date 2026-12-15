import { Button, Card, Empty, Flex, Popconfirm, Typography } from "antd";
import type { WorkoutSession } from "../domain/workout";

type CompletedTodayCardProps = {
  sessions: WorkoutSession[];
  busy: boolean;
  onUndo: (sessionId: number) => Promise<void>;
};

export function CompletedTodayCard({ sessions, busy, onUndo }: CompletedTodayCardProps) {
  return (
    <Card title="Completed today" className="h-full shadow-sm">
      {sessions.length === 0 ? (
        <Empty description="No completed sessions today." />
      ) : (
        <Flex vertical gap={8}>
          {sessions.map((session) => (
            <Flex key={session.id} align="center" justify="space-between" gap={8}>
              <Typography.Text>
                {session.name} · {session.exercises.length} exercises
              </Typography.Text>
              <Popconfirm
                title="Undo this completed session?"
                description="If it checked in a linked habit, that check-in will be reversed."
                okText="Undo"
                okButtonProps={{ danger: true }}
                onConfirm={() => void onUndo(session.id)}
              >
                <Button size="small" disabled={busy}>
                  Undo
                </Button>
              </Popconfirm>
            </Flex>
          ))}
        </Flex>
      )}
    </Card>
  );
}
