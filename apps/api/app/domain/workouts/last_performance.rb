# frozen_string_literal: true

module Workouts
  # Previous completed work and a simple next-load hint.
  module LastPerformance
    LOAD_STEP = 2.5

    module_function

    def previous_set_map(sets)
      Array(sets).each_with_object({}) do |set, map|
        next unless set.completed

        map[set.position] = {
          weight: set.weight&.to_f,
          reps: set.reps,
          duration_seconds: set.duration_seconds,
          distance_km: set.distance_km&.to_f,
          intensity: set.intensity
        }
      end
    end

    def snapshot(sets, target_reps: nil)
      completed = Array(sets).select(&:completed)
      return nil if completed.empty?

      last = completed.last
      hit_target = target_reps.present? && completed.all? { |set| set.reps.to_i >= target_reps }
      suggested_weight = last.weight
      if hit_target && last.weight.present?
        suggested_weight = last.weight.to_f + LOAD_STEP
      end

      {
        weight: last.weight&.to_f,
        reps: last.reps,
        duration_seconds: last.duration_seconds,
        distance_km: last.distance_km&.to_f,
        intensity: last.intensity,
        suggested_weight: suggested_weight&.to_f,
        suggested_reps: target_reps || last.reps,
        suggested_intensity: last.intensity
      }
    end
  end
end
