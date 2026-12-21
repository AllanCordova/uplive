import type { AxiosInstance } from "axios";
import type { ExerciseBurn } from "../domain/exercise-burn";
import type { WorkoutGateway } from "../domain/workout-gateway";
import type {
  Exercise,
  ExerciseInput,
  RestDay,
  Routine,
  RoutineInput,
  SessionSetInput,
  WorkoutSession,
} from "../domain/workout";
import {
  exerciseDtoSchema,
  exercisesDtoSchema,
  restDaysDtoSchema,
  routineDtoSchema,
  routinesDtoSchema,
  sessionDtoSchema,
  sessionsDtoSchema,
} from "./workout-dto-schema";
import { exerciseBurnFromDto } from "./exercise-burn-schema";

export class HttpWorkoutGateway implements WorkoutGateway {
  constructor(private readonly http: AxiosInstance) {}

  async listExercises(archived = false): Promise<Exercise[]> {
    const { data } = await this.http.get("/exercises", { params: { archived } });
    return exercisesDtoSchema.parse(data);
  }

  async showExercise(id: number): Promise<Exercise> {
    const { data } = await this.http.get(`/exercises/${id}`);
    return exerciseDtoSchema.parse(data);
  }

  async createExercise(input: ExerciseInput): Promise<Exercise> {
    const { data } = await this.http.post("/exercises", { exercise: input });
    return exerciseDtoSchema.parse(data);
  }

  async updateExercise(id: number, input: ExerciseInput): Promise<Exercise> {
    const { data } = await this.http.patch(`/exercises/${id}`, { exercise: input });
    return exerciseDtoSchema.parse(data);
  }

  async deleteExercise(id: number): Promise<void> {
    await this.http.delete(`/exercises/${id}`);
  }

  async listRoutines(archived = false): Promise<Routine[]> {
    const { data } = await this.http.get("/routines", { params: { archived } });
    return routinesDtoSchema.parse(data);
  }

  async showRoutine(id: number): Promise<Routine> {
    const { data } = await this.http.get(`/routines/${id}`);
    return routineDtoSchema.parse(data);
  }

  async createRoutine(input: RoutineInput): Promise<Routine> {
    const { data } = await this.http.post("/routines", { routine: input });
    return routineDtoSchema.parse(data);
  }

  async updateRoutine(id: number, input: RoutineInput): Promise<Routine> {
    const { data } = await this.http.patch(`/routines/${id}`, { routine: input });
    return routineDtoSchema.parse(data);
  }

  async uploadRoutineCover(id: number, cover: File): Promise<Routine> {
    const body = new FormData();
    body.append("cover", cover);
    const { data } = await this.http.post(`/routines/${id}/cover`, body, {
      headers: { "Content-Type": undefined },
    });
    return routineDtoSchema.parse(data);
  }

  async deleteRoutine(id: number): Promise<void> {
    await this.http.delete(`/routines/${id}`);
  }

  async listSessions(status?: string): Promise<WorkoutSession[]> {
    const { data } = await this.http.get("/workout_sessions", { params: { status } });
    return sessionsDtoSchema.parse(data);
  }

  async showSession(id: number): Promise<WorkoutSession> {
    const { data } = await this.http.get(`/workout_sessions/${id}`);
    return sessionDtoSchema.parse(data);
  }

  async startSession(input: {
    routine_id?: number;
    name?: string;
    occurred_on?: string;
  }): Promise<WorkoutSession> {
    const { data } = await this.http.post("/workout_sessions", input);
    return sessionDtoSchema.parse(data);
  }

  async completeSession(id: number, updateRoutine = false): Promise<WorkoutSession> {
    const { data } = await this.http.post(`/workout_sessions/${id}/complete`, {
      update_routine: updateRoutine,
    });
    return sessionDtoSchema.parse(data);
  }

  async cancelSession(id: number): Promise<WorkoutSession> {
    const { data } = await this.http.delete(`/workout_sessions/${id}`);
    return sessionDtoSchema.parse(data);
  }

  async updateSet(
    sessionId: number,
    setId: number,
    input: SessionSetInput,
  ): Promise<WorkoutSession> {
    const { data } = await this.http.patch(`/workout_sessions/${sessionId}/sets/${setId}`, input);
    return sessionDtoSchema.parse(data);
  }

  async listRestDays(): Promise<RestDay[]> {
    const { data } = await this.http.get("/workout_rest_days");
    return restDaysDtoSchema.parse(data);
  }

  async setRestDay(occurredOn: string, rest: boolean): Promise<RestDay[]> {
    const { data } = await this.http.put(`/workout_rest_days/${occurredOn}`, { rest });
    return restDaysDtoSchema.parse(data);
  }

  async todayExerciseBurn(date: string): Promise<ExerciseBurn> {
    const { data } = await this.http.get("/performance/energy_balance", {
      params: { from: date, to: date, today: date },
    });
    return exerciseBurnFromDto(data);
  }
}
