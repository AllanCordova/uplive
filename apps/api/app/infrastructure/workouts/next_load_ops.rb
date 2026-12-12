# frozen_string_literal: true

module Workouts
  module NextLoadOps
    def next_load(id, user_id:)
      routine = routine_scope(user_id).includes(routine_exercises: :exercise).find(id)
      previous = last_completed_session(user_id:, routine_id: routine.id)
      sets_by_exercise = previous ? previous.session_exercises.index_by(&:exercise_id).transform_values(&:session_sets) : {}

      routine.routine_exercises.map do |item|
        snapshot = LastPerformance.snapshot(sets_by_exercise[item.exercise_id], target_reps: item.target_reps)
        NextLoadEntity.new(
          exercise_id: item.exercise_id,
          exercise_name: item.exercise.name,
          measure_kind: item.exercise.measure_kind,
          suggested_weight: snapshot&.dig(:suggested_weight) || item.target_weight,
          suggested_reps: snapshot&.dig(:suggested_reps) || item.target_reps,
          suggested_duration_seconds: snapshot&.dig(:duration_seconds) || item.target_duration_seconds,
          suggested_intensity: snapshot&.dig(:suggested_intensity) || item.target_intensity
        )
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{id}"
    end

    private

    def last_completed_session(user_id:, routine_id:)
      WorkoutSession.where(user_id:, routine_id:, status: "completed")
        .includes(session_exercises: :session_sets)
        .order(occurred_on: :desc, id: :desc)
        .first
    end
  end
end
