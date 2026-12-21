import type { Habit } from "../../habits/domain/habit";
import type { Exercise, Routine, RoutineInput } from "../../workouts/domain/workout";
import type { TeacherUser } from "./teacher-user";

export interface TeacherGateway {
  listUsers(): Promise<TeacherUser[]>;
  showUser(userId: number): Promise<TeacherUser>;
  listExercises(userId: number): Promise<Exercise[]>;
  listHabits(userId: number): Promise<Habit[]>;
  createRoutine(userId: number, input: RoutineInput): Promise<Routine>;
  listRoutines(userId: number): Promise<Routine[]>;
  showRoutine(userId: number, routineId: number): Promise<Routine>;
  deleteRoutine(userId: number, routineId: number): Promise<void>;
  createAccessLink(userId: number): Promise<{ url: string }>;
}
