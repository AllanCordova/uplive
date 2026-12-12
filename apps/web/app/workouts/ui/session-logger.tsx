import { Button, Flex, Typography } from "antd";
import { useRef, useState } from "react";
import type { Exercise, WorkoutSession } from "../domain/workout";
import { SessionExerciseStage } from "./session-exercise-stage";
import { readExerciseIndex, writeExerciseIndex } from "./session-exercise-index";

type SessionLoggerProps = {
  session: WorkoutSession;
  exercises: Exercise[];
  busy: boolean;
  onUpdateSet: (
    setId: number,
    input: {
      weight?: number | null;
      reps?: number | null;
      duration_seconds?: number | null;
      intensity?: number | null;
    },
  ) => Promise<void>;
  onComplete: () => Promise<void>;
  onCancel: () => Promise<void>;
  onOpenExercise: (exerciseId: number) => void;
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
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(() => readExerciseIndex(session.id, count));
  const current = session.exercises[index];
  const library = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const last = index >= count - 1;

  function goTo(next: number) {
    const clamped = Math.min(Math.max(next, 0), Math.max(count - 1, 0));
    setIndex(clamped);
    writeExerciseIndex(session.id, clamped);
  }

  function queueSave(
    setId: number,
    input: {
      weight?: number | null;
      reps?: number | null;
      duration_seconds?: number | null;
      intensity?: number | null;
    },
  ) {
    pendingSave.current = pendingSave.current.catch(() => undefined).then(async () => {
      try {
        await onUpdateSet(setId, input);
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
    } catch {
      setError("Could not finish this workout. Check the last set and try again.");
    }
  }

  if (!current) {
    return <Typography.Text type="secondary">This session has no exercises.</Typography.Text>;
  }

  return (
    <Flex vertical gap={20}>
      <Flex align="center" justify="space-between" gap={12}>
        <Typography.Text type="secondary">
          Exercise {index + 1} of {count}
        </Typography.Text>
        <Typography.Text type="secondary">{session.status}</Typography.Text>
      </Flex>

      <SessionExerciseStage
        exercise={current}
        guide={current.exercise_id ? library.get(current.exercise_id) : undefined}
        disabled={session.status !== "in_progress"}
        onOpenExercise={onOpenExercise}
        onUpdateSet={queueSave}
      />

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

      {error ? <Typography.Text type="danger">{error}</Typography.Text> : null}
      {session.status === "in_progress" ? (
        <Flex gap={8} wrap>
          <Button type="primary" size="large" disabled={busy} onClick={() => void finish()}>
            Finish
          </Button>
          <Button danger size="large" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        </Flex>
      ) : null}
    </Flex>
  );
}
