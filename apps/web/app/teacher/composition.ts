import { api } from "../lib/api-client";
import type { TeacherGateway } from "./domain/teacher-gateway";
import { HttpTeacherGateway } from "./infrastructure/http-teacher-gateway";

export function createTeacherServices(gateway: TeacherGateway = new HttpTeacherGateway(api)) {
  return {
    listUsers: () => gateway.listUsers(),
    showUser: (userId: number) => gateway.showUser(userId),
    listExercises: (userId: number) => gateway.listExercises(userId),
    listHabits: (userId: number) => gateway.listHabits(userId),
    createRoutine: (userId: number, input: Parameters<TeacherGateway["createRoutine"]>[1]) =>
      gateway.createRoutine(userId, input),
    listRoutines: (userId: number) => gateway.listRoutines(userId),
    showRoutine: (userId: number, routineId: number) => gateway.showRoutine(userId, routineId),
    deleteRoutine: (userId: number, routineId: number) => gateway.deleteRoutine(userId, routineId),
    createAccessLink: (userId: number) => gateway.createAccessLink(userId),
  };
}

export const teacherServices = createTeacherServices();
