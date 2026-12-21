# frozen_string_literal: true

module Workouts
  module WorkoutMappers
    def to_exercise(row)
      ExerciseEntity.new(
        id: row.id, name: row.name, measure_kind: row.measure_kind, activity_kind: row.activity_kind,
        muscle_group: row.muscle_group, description: row.description, gif_url: row.gif_url,
        supports_distance: row.supports_distance, home: row.home, custom: row.custom, archived: row.archived,
        created_at: row.created_at, updated_at: row.updated_at
      )
    end

    def to_routine(row)
      RoutineEntity.new(
        id: row.id, name: row.name, notes: row.notes, cover_url: row.cover_url, position: row.position,
        archived: row.archived, schedule_days: Array(row.schedule_days).map(&:to_i),
        repeats: row.repeats, habit_id: row.habit_id,
        created_at: row.created_at, updated_at: row.updated_at,
        exercises: row.routine_exercises.map do |item|
          RoutineExerciseEntity.new(
            id: item.id, exercise_id: item.exercise_id,
            exercise_name: item.exercise.name, measure_kind: item.exercise.measure_kind,
            position: item.position, target_sets: item.target_sets,
            target_reps: item.target_reps, target_weight: item.target_weight,
            target_duration_seconds: item.target_duration_seconds,
            target_distance_km: item.target_distance_km,
            target_intensity: item.target_intensity
          )
        end
      )
    end

    def fallback_activity_kind(measure_kind)
      measure_kind == "intensity_duration" ? "cardio" : "strength"
    end

    def to_session(row)
      SessionEntity.new(
        id: row.id, routine_id: row.routine_id, linked_habit_id: row.linked_habit_id,
        habit_incremented: row.habit_incremented, name: row.name, status: row.status,
        occurred_on: row.occurred_on, started_at: row.started_at, completed_at: row.completed_at,
        created_at: row.created_at, updated_at: row.updated_at,
        exercises: row.session_exercises.map do |item|
          SessionExerciseEntity.new(
            id: item.id, exercise_id: item.exercise_id, exercise_name: item.exercise_name,
            activity_kind: item.exercise&.activity_kind || fallback_activity_kind(item.measure_kind),
            measure_kind: item.measure_kind, supports_distance: item.supports_distance,
            position: item.position, previous: nil,
            sets: item.session_sets.map do |set|
              SessionSetEntity.new(
                id: set.id, position: set.position, weight: set.weight,
                reps: set.reps, duration_seconds: set.duration_seconds,
                distance_km: set.distance_km,
                intensity: set.intensity, completed: set.completed, previous: nil
              )
            end
          )
        end
      )
    end
  end
end
