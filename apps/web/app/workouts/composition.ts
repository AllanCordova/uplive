import { api } from "../lib/api-client";
import type { WorkoutGateway } from "./domain/workout-gateway";
import type {
  Exercise,
  ExerciseInput,
  Routine,
  RoutineInput,
  SessionSetInput,
  WorkoutSession,
} from "./domain/workout";
import { HttpWorkoutGateway } from "./infrastructure/http-workout-gateway";

export type WorkoutServices = {
  listExercises: (archived?: boolean) => Promise<Exercise[]>;
  showExercise: (id: number) => Promise<Exercise>;
  createExercise: (input: ExerciseInput) => Promise<Exercise>;
  listRoutines: (archived?: boolean) => Promise<Routine[]>;
  showRoutine: (id: number) => Promise<Routine>;
  createRoutine: (input: RoutineInput) => Promise<Routine>;
  updateRoutine: (id: number, input: RoutineInput) => Promise<Routine>;
  uploadRoutineCover: (id: number, cover: File) => Promise<Routine>;
  deleteRoutine: (id: number) => Promise<void>;
  listSessions: (status?: string) => Promise<WorkoutSession[]>;
  showSession: (id: number) => Promise<WorkoutSession>;
  startSession: (input: {
    routine_id?: number;
    name?: string;
    occurred_on?: string;
  }) => Promise<WorkoutSession>;
  completeSession: (id: number, updateRoutine?: boolean) => Promise<WorkoutSession>;
  cancelSession: (id: number) => Promise<WorkoutSession>;
  updateSet: (sessionId: number, setId: number, input: SessionSetInput) => Promise<WorkoutSession>;
};

export function createWorkoutServices(
  gateway: WorkoutGateway = new HttpWorkoutGateway(api),
): WorkoutServices {
  return {
    listExercises: (archived) => gateway.listExercises(archived),
    showExercise: (id) => gateway.showExercise(id),
    createExercise: (input) => gateway.createExercise(input),
    listRoutines: (archived) => gateway.listRoutines(archived),
    showRoutine: (id) => gateway.showRoutine(id),
    createRoutine: (input) => gateway.createRoutine(input),
    updateRoutine: (id, input) => gateway.updateRoutine(id, input),
    uploadRoutineCover: (id, cover) => gateway.uploadRoutineCover(id, cover),
    deleteRoutine: (id) => gateway.deleteRoutine(id),
    listSessions: (status) => gateway.listSessions(status),
    showSession: (id) => gateway.showSession(id),
    startSession: (input) => gateway.startSession(input),
    completeSession: (id, updateRoutine) => gateway.completeSession(id, updateRoutine),
    cancelSession: (id) => gateway.cancelSession(id),
    updateSet: (sessionId, setId, input) => gateway.updateSet(sessionId, setId, input),
  };
}

export const workoutServices = createWorkoutServices();
