import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("schedule", "routes/schedule.tsx"),
  route("habits", "routes/habits.tsx"),
  route("habits/new", "routes/habit-new.tsx"),
  route("workouts", "routes/workouts.tsx"),
  route("workouts/exercises", "routes/workout-exercises.tsx"),
  route("workouts/exercises/new", "routes/workout-exercise-new.tsx"),
  route("workouts/exercises/:exerciseId", "routes/workout-exercise.tsx"),
  route("workouts/exercises/:exerciseId/edit", "routes/workout-exercise-edit.tsx"),
  route("workouts/routines/:routineId", "routes/workout-routine.tsx"),
  route("workouts/routines/:routineId/edit", "routes/workout-routine-edit.tsx"),
  route("workouts/sessions/:sessionId", "routes/workout-session.tsx"),
  route("nutrition", "routes/nutrition.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
  route("verify-email", "routes/verify-email.tsx"),
  route("forgot-password", "routes/forgot-password.tsx"),
  route("reset-password", "routes/reset-password.tsx"),
  route("change-password", "routes/change-password.tsx"),
  route("profile", "routes/profile.tsx"),
] satisfies RouteConfig;
