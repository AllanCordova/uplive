import type { Habit } from "../../habits/domain/habit";
import type { Exercise, Routine, RoutineInput } from "../../workouts/domain/workout";
import type { TeacherUser } from "./teacher-user";

export interface TeacherGateway {
  listUsers(): Promise<TeacherUser[]>;
  showUser(userId: number): Promise<TeacherUser>;
  listExercises(userId: number): Promise<Exercise[]>;
  listHabits(userId: number): Promise<Habit[]>;
  createRoutine(userId: number, input: RoutineInput): Promise<Routine>;
  createAccessLink(userId: number): Promise<{ url: string }>;
}
