# frozen_string_literal: true

module Workouts
  SessionSetEntity = Data.define(
    :id, :position, :weight, :reps, :duration_seconds, :distance_km, :intensity, :completed, :previous
  ) do
    def as_json(*)
      {
        id:, position:,
        weight: weight&.to_f,
        reps:, duration_seconds:,
        distance_km: distance_km&.to_f,
        intensity:, completed:, previous:
      }
    end
  end

  SessionExerciseEntity = Data.define(
    :id, :exercise_id, :exercise_name, :activity_kind, :measure_kind, :supports_distance, :position, :sets, :previous
  ) do
    def as_json(*)
      {
        id:, exercise_id:, exercise_name:, activity_kind:, measure_kind:, supports_distance:, position:,
        sets: sets.map(&:as_json), previous:
      }
    end
  end

  SessionEntity = Data.define(
    :id, :routine_id, :linked_habit_id, :habit_incremented, :name, :status, :occurred_on,
    :started_at, :completed_at, :exercises, :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:, routine_id:, linked_habit_id:, habit_incremented:, name:, status:,
        occurred_on: occurred_on.iso8601,
        started_at:, completed_at:,
        exercises: exercises.map(&:as_json),
        created_at:, updated_at:
      }
    end
  end
end
