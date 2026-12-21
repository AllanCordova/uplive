import type { ExerciseBurn } from "./exercise-burn";
import type {
  Exercise,
  ExerciseInput,
  RestDay,
  Routine,
  RoutineInput,
  SessionSetInput,
  WorkoutSession,
} from "./workout";

export interface WorkoutGateway {
  listExercises(archived?: boolean): Promise<Exercise[]>;
  showExercise(id: number): Promise<Exercise>;
  createExercise(input: ExerciseInput): Promise<Exercise>;
  updateExercise(id: number, input: ExerciseInput): Promise<Exercise>;
  deleteExercise(id: number): Promise<void>;

  listRoutines(archived?: boolean): Promise<Routine[]>;
  showRoutine(id: number): Promise<Routine>;
  createRoutine(input: RoutineInput): Promise<Routine>;
  updateRoutine(id: number, input: RoutineInput): Promise<Routine>;
  uploadRoutineCover(id: number, cover: File): Promise<Routine>;
  deleteRoutine(id: number): Promise<void>;

  listSessions(status?: string): Promise<WorkoutSession[]>;
  showSession(id: number): Promise<WorkoutSession>;
  startSession(input: {
    routine_id?: number;
    name?: string;
    occurred_on?: string;
  }): Promise<WorkoutSession>;
  completeSession(id: number, updateRoutine?: boolean): Promise<WorkoutSession>;
  cancelSession(id: number): Promise<WorkoutSession>;
  updateSet(sessionId: number, setId: number, input: SessionSetInput): Promise<WorkoutSession>;

  listRestDays(): Promise<RestDay[]>;
  setRestDay(occurredOn: string, rest: boolean): Promise<RestDay[]>;
  todayExerciseBurn(date: string): Promise<ExerciseBurn>;
}
