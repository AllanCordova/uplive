# frozen_string_literal: true

module Workouts
  module SessionHistory
    def with_previous(entity, record)
      previous_by_exercise = previous_sets_by_exercise(record)
      targets = routine_targets(record)
      SessionEntity.new(
        **entity.to_h.except(:exercises),
        exercises: entity.exercises.map do |exercise|
          prior_sets = previous_by_exercise[exercise.exercise_id]
          prior_by_position = LastPerformance.previous_set_map(prior_sets)
          SessionExerciseEntity.new(
            **exercise.to_h.except(:previous, :sets),
            previous: LastPerformance.snapshot(
              prior_sets,
              target_reps: targets[exercise.exercise_id]
            ),
            sets: exercise.sets.map do |set|
              SessionSetEntity.new(
                **set.to_h.except(:previous),
                previous: prior_by_position[set.position]
              )
            end
          )
        end
      )
    end

    private

    def previous_sets_by_exercise(record)
      previous = previous_completed_session(record)
      return {} unless previous

      previous.session_exercises.index_by(&:exercise_id).transform_values(&:session_sets)
    end

    def previous_completed_session(record)
      scope = WorkoutSession.where(user_id: record.user_id, status: "completed")
        .where.not(id: record.id)
        .includes(session_exercises: :session_sets)
        .order(occurred_on: :desc, id: :desc)
      scope = scope.where(routine_id: record.routine_id) if record.routine_id
      scope.first
    end

    def routine_targets(record)
      return {} unless record.routine_id

      RoutineExercise.where(routine_id: record.routine_id).pluck(:exercise_id, :target_reps).to_h
    end
  end
end
