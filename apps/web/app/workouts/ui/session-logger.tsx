import { Button, Flex, Popconfirm, Tag, Typography } from "antd";
import { useRef, useState } from "react";
import type { Exercise, SessionSetInput, SessionStatus, WorkoutSession } from "../domain/workout";
import { RestTimerBar } from "./rest-timer-bar";
import {
  clearExerciseIndex,
  readExerciseIndex,
  writeExerciseIndex,
} from "./session-exercise-index";
import { SessionExerciseStage } from "./session-exercise-stage";
import { useRestTimer } from "./use-rest-timer";

type SessionLoggerProps = {
  session: WorkoutSession;
  exercises: Exercise[];
  busy: boolean;
  onUpdateSet: (setId: number, input: SessionSetInput) => Promise<WorkoutSession>;
  onComplete: () => Promise<void>;
  onCancel: () => Promise<void>;
  onOpenExercise: (exerciseId: number) => void;
};

function completedSetIdsFrom(session: WorkoutSession): Set<number> {
  return new Set(
    session.exercises
      .flatMap((exercise) => exercise.sets)
      .filter((set) => set.completed)
      .map((set) => set.id),
  );
}

const SESSION_STATUS_BADGE: Record<SessionStatus, { color: string; label: string }> = {
  in_progress: { color: "blue", label: "In progress" },
  completed: { color: "green", label: "Completed" },
  cancelled: { color: "default", label: "Cancelled" },
};

export function SessionLogger({
  session,
  exercises,
  busy,
  onUpdateSet,
  onComplete,
  onCancel,
  onOpenExercise,
}: SessionLoggerProps) {
  const count = session.exercises.length;
  const pendingSave = useRef(Promise.resolve());
  const saveFailed = useRef(false);
  const completedSetIds = useRef<Set<number>>(completedSetIdsFrom(session));
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(() => readExerciseIndex(session.id, count));
  const restTimer = useRestTimer(session.id);

  const current = session.exercises[index];
  const library = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const last = index >= count - 1;
  const inProgress = session.status === "in_progress";

  function goTo(next: number) {
    const clamped = Math.min(Math.max(next, 0), Math.max(count - 1, 0));
    setIndex(clamped);
    writeExerciseIndex(session.id, clamped);
  }

  function queueSave(setId: number, input: SessionSetInput) {
    pendingSave.current = pendingSave.current.catch(() => undefined).then(async () => {
      try {
        const updated = await onUpdateSet(setId, input);
        const savedSet = updated.exercises
          .flatMap((exercise) => exercise.sets)
          .find((set) => set.id === setId);
        if (savedSet) {
          const wasCompleted = completedSetIds.current.has(setId);
          if (savedSet.completed && !wasCompleted) {
            completedSetIds.current.add(setId);
            restTimer.start();
          } else if (!savedSet.completed && wasCompleted) {
            completedSetIds.current.delete(setId);
          }
        }
        saveFailed.current = false;
        setError(null);
      } catch {
        saveFailed.current = true;
        setError("Could not save this set. Try again.");
        throw new Error("set save failed");
      }
    });
    void pendingSave.current.catch(() => undefined);
    return pendingSave.current;
  }

  async function finish() {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    try {
      await pendingSave.current;
      if (saveFailed.current) throw new Error("set save failed");
      await onComplete();
      restTimer.clear();
      clearExerciseIndex(session.id);
    } catch {
      setError("Could not finish this workout. Check the last set and try again.");
    }
  }

  async function cancel() {
    await onCancel();
    restTimer.clear();
    clearExerciseIndex(session.id);
  }

  if (!current) {
    return <Typography.Text type="secondary">This session has no exercises.</Typography.Text>;
  }

  const statusBadge = SESSION_STATUS_BADGE[session.status];

  return (
    <Flex vertical gap={20}>
      <Flex align="center" justify="space-between" gap={12}>
        <Typography.Text type="secondary" className="tabular-nums">
          Exercise {index + 1} of {count}
        </Typography.Text>
        <Tag color={statusBadge.color} className="!m-0 font-medium">
          {statusBadge.label}
        </Tag>
      </Flex>

      {inProgress ? (
        <RestTimerBar
          timer={restTimer.timer}
          nowMs={restTimer.nowMs}
          disabled={busy}
          onStart={restTimer.start}
          onPause={restTimer.pause}
          onResume={restTimer.resume}
          onReset={restTimer.reset}
          onAdjust={restTimer.adjust}
          onSelectPreset={restTimer.selectPreset}
        />
      ) : null}

      <SessionExerciseStage
        exercise={current}
        guide={current.exercise_id ? library.get(current.exercise_id) : undefined}
        disabled={!inProgress}
        onOpenExercise={onOpenExercise}
        onUpdateSet={queueSave}
      />

      {count > 1 ? (
        <Flex gap={12}>
          <Button size="large" className="flex-1" disabled={index === 0} onClick={() => goTo(index - 1)}>
            Previous
          </Button>
          <Button
            type="primary"
            size="large"
            className="flex-1"
            disabled={last}
            onClick={() => goTo(index + 1)}
          >
            Next
          </Button>
        </Flex>
      ) : null}

      {error ? <Typography.Text type="danger">{error}</Typography.Text> : null}
      {inProgress ? (
        <Flex gap={8}>
          <Button type="primary" size="large" className="flex-1 sm:flex-none" disabled={busy} onClick={() => void finish()}>
            Finish
          </Button>
          <Popconfirm
            title="Cancel this workout?"
            description="In-progress sets will be discarded."
            okText="Cancel workout"
            okButtonProps={{ danger: true }}
            onConfirm={() => void cancel()}
          >
            <Button danger size="large" disabled={busy}>
              Cancel
            </Button>
          </Popconfirm>
        </Flex>
      ) : null}
    </Flex>
  );
}
