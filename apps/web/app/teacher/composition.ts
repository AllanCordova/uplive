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
    createAccessLink: (userId: number) => gateway.createAccessLink(userId),
  };
}

export const teacherServices = createTeacherServices();
