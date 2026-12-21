# frozen_string_literal: true

module Workouts
  module ExerciseOps
    def delete_exercise(id, user_id:)
      Exercise.transaction do
        record = exercise_scope(user_id).find(id)
        raise ValidationError, [ "Built-in exercises cannot be deleted" ] unless record.custom

        SessionExercise.where(exercise_id: record.id).update_all(exercise_id: nil)
        record.destroy!
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Exercise with 'id'=#{id}"
    rescue ActiveRecord::DeleteRestrictionError
      raise ValidationError, [ "Exercise is used in a routine" ]
    end

    private

    def measure_kind_for(attributes)
      return attributes[:measure_kind] if attributes[:measure_kind].present?
      %w[cardio sport].include?(attributes[:activity_kind]) ? "intensity_duration" : "weight_reps"
    end

    def supports_distance_for(attributes)
      if attributes.key?(:supports_distance)
        return ActiveModel::Type::Boolean.new.cast(attributes[:supports_distance])
      end

      attributes[:activity_kind] == "cardio" && !attributes[:name].to_s.strip.casecmp?("jump rope")
    end

    def exercise_create_attrs(user_id, attributes)
      {
        user_id:,
        name: attributes[:name].to_s.strip,
        activity_kind: attributes[:activity_kind] || "strength",
        measure_kind: measure_kind_for(attributes),
        muscle_group: attributes[:muscle_group] || "other",
        description: attributes[:description],
        gif_url: attributes[:gif_url].presence || StarterCatalog.gif_for(attributes[:name]),
        supports_distance: supports_distance_for(attributes),
        home: ActiveModel::Type::Boolean.new.cast(attributes[:home]) || false,
        custom: true
      }
    end
  end
end
