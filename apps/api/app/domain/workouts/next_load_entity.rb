# frozen_string_literal: true

module Workouts
  NextLoadEntity = Data.define(
    :exercise_id, :exercise_name, :measure_kind,
    :suggested_weight, :suggested_reps, :suggested_duration_seconds, :suggested_intensity
  ) do
    def as_json(*)
      {
        exercise_id:, exercise_name:, measure_kind:,
        suggested_weight: suggested_weight&.to_f,
        suggested_reps:, suggested_duration_seconds:, suggested_intensity:
      }
    end
  end
end
