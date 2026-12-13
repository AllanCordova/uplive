import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { SessionSetInput, WorkoutSession } from "../domain/workout";
import { readSessionRestTimer, writeSessionRestTimer } from "./rest-timer-storage";
import { SessionLogger } from "./session-logger";

function buildSession(): WorkoutSession {
  return {
    id: 42,
    routine_id: 7,
    linked_habit_id: null,
    habit_incremented: false,
    name: "Push",
    status: "in_progress",
    occurred_on: "2026-12-12",
    started_at: "2026-12-12T10:00:00Z",
    completed_at: null,
    created_at: "2026-12-12T10:00:00Z",
    updated_at: "2026-12-12T10:00:00Z",
    exercises: [
      {
        id: 10,
        exercise_id: 1,
        exercise_name: "Bench Press",
        measure_kind: "weight_reps",
        position: 0,
        previous: {
          weight: 60,
          reps: 10,
          duration_seconds: null,
          intensity: null,
          suggested_weight: 62.5,
          suggested_reps: 10,
          suggested_intensity: null,
        },
        sets: [
          {
            id: 101,
            position: 0,
            weight: null,
            reps: null,
            duration_seconds: null,
            intensity: null,
            completed: false,
            previous: { weight: 60, reps: 10, duration_seconds: null, intensity: null },
          },
          {
            id: 102,
            position: 1,
            weight: null,
            reps: null,
            duration_seconds: null,
            intensity: null,
            completed: false,
            previous: null,
          },
        ],
      },
    ],
  };
}

function LoggerHarness({ initial }: { initial: WorkoutSession }) {
  const [session, setSession] = useState(initial);

  async function handleUpdateSet(setId: number, input: SessionSetInput): Promise<WorkoutSession> {
    const next: WorkoutSession = {
      ...session,
      exercises: session.exercises.map((exercise) => ({
        ...exercise,
        sets: exercise.sets.map((set) => {
          if (set.id !== setId) return set;
          const weight = input.weight !== undefined ? input.weight : set.weight;
          const reps = input.reps !== undefined ? input.reps : set.reps;
          return {
            ...set,
            weight,
            reps,
            completed: weight != null && reps != null && reps > 0,
          };
        }),
      })),
    };
    setSession(next);
    return next;
  }

  return (
    <AppProviders>
      <SessionLogger
        session={session}
        exercises={[]}
        busy={false}
        onUpdateSet={handleUpdateSet}
        onComplete={vi.fn().mockResolvedValue(undefined)}
        onCancel={vi.fn().mockResolvedValue(undefined)}
        onOpenExercise={vi.fn()}
      />
    </AppProviders>
  );
}

describe("SessionLogger", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows read-only per-set previous hints with empty inputs and starts rest timer when a set completes", async () => {
    const user = userEvent.setup();
    render(<LoggerHarness initial={buildSession()} />);

    expect(screen.getByText("Prev: 60 kg × 10")).toBeInTheDocument();
    expect(screen.getByText("Prev: —")).toBeInTheDocument();
    const kgInputs = screen.getAllByPlaceholderText("kg");
    const repsInputs = screen.getAllByPlaceholderText("reps");
    expect(kgInputs[0]).toHaveValue("");
    expect(repsInputs[0]).toHaveValue("");

    await user.type(kgInputs[0], "60");
    await user.type(repsInputs[0], "10");

    await waitFor(() => {
      expect(screen.getByText("Resting")).toBeInTheDocument();
    });
    expect(screen.getByText("1/2 sets done")).toBeInTheDocument();
    expect(readSessionRestTimer(42).status).toBe("running");
  });

  it("restores a running rest timer across page reload", () => {
    const futureEnd = Date.now() + 45_000;
    writeSessionRestTimer(42, {
      status: "running",
      durationSeconds: 90,
      endsAtMs: futureEnd,
      remainingSeconds: 45,
    });

    render(<LoggerHarness initial={buildSession()} />);

    expect(screen.getByText("Resting")).toBeInTheDocument();
    expect(screen.getByLabelText("Rest countdown").textContent).toMatch(/^00:4[45]$/);
  });
});
