import type { AxiosInstance } from "axios";
import { habitsDtoSchema } from "../../habits/infrastructure/habit-dto-schema";
import {
  exercisesDtoSchema,
  routineDtoSchema,
  routinesDtoSchema,
} from "../../workouts/infrastructure/workout-dto-schema";
import type { TeacherGateway } from "../domain/teacher-gateway";
import { accessLinkDtoSchema, teacherUserDtoSchema, teacherUsersDtoSchema } from "./teacher-dto-schema";

export class HttpTeacherGateway implements TeacherGateway {
  constructor(private readonly http: AxiosInstance) {}

  async listUsers() {
    const { data } = await this.http.get("/teacher/users");
    return teacherUsersDtoSchema.parse(data);
  }

  async showUser(userId: number) {
    const { data } = await this.http.get(`/teacher/users/${userId}`);
    return teacherUserDtoSchema.parse(data);
  }

  async listExercises(userId: number) {
    const { data } = await this.http.get(`/teacher/users/${userId}/exercises`);
    return exercisesDtoSchema.parse(data);
  }

  async listHabits(userId: number) {
    const { data } = await this.http.get(`/teacher/users/${userId}/habits`);
    return habitsDtoSchema.parse(data);
  }

  async createRoutine(userId: number, input: Parameters<TeacherGateway["createRoutine"]>[1]) {
    const { data } = await this.http.post(`/teacher/users/${userId}/routines`, { routine: input });
    return routineDtoSchema.parse(data);
  }

  async listRoutines(userId: number) {
    const { data } = await this.http.get(`/teacher/users/${userId}/routines`);
    return routinesDtoSchema.parse(data);
  }

  async showRoutine(userId: number, routineId: number) {
    const { data } = await this.http.get(`/teacher/users/${userId}/routines/${routineId}`);
    return routineDtoSchema.parse(data);
  }

  async deleteRoutine(userId: number, routineId: number) {
    await this.http.delete(`/teacher/users/${userId}/routines/${routineId}`);
  }

  async createAccessLink(userId: number) {
    const { data } = await this.http.post(`/teacher/users/${userId}/access_link`);
    return accessLinkDtoSchema.parse(data);
  }
}
