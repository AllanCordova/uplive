# frozen_string_literal: true

module Workouts
  RoutineExerciseEntity = Data.define(
    :id, :exercise_id, :exercise_name, :measure_kind, :position,
    :target_sets, :target_reps, :target_weight, :target_duration_seconds, :target_distance_km,
    :target_intensity
  ) do
    def as_json(*)
      {
        id:, exercise_id:, exercise_name:, measure_kind:, position:,
        target_sets:, target_reps:,
        target_weight: target_weight&.to_f,
        target_duration_seconds:,
        target_distance_km: target_distance_km&.to_f,
        target_intensity:
      }
    end
  end

  RoutineEntity = Data.define(
    :id, :name, :notes, :cover_url, :position, :archived, :schedule_days, :repeats,
    :habit_id, :exercises, :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:, name:, notes:, cover_url:, position:, archived:,
        schedule_days:, repeats:, habit_id:,
        exercises: exercises.map(&:as_json),
        created_at:, updated_at:
      }
    end
  end
end
