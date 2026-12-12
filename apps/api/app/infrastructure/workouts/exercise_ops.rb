# frozen_string_literal: true

module Workouts
  module ExerciseOps
    def delete_exercise(id, user_id:)
      Exercise.transaction do
        record = exercise_scope(user_id).find(id)
        SessionExercise.where(exercise_id: record.id).update_all(exercise_id: nil)
        record.destroy!
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Exercise with 'id'=#{id}"
    rescue ActiveRecord::DeleteRestrictionError
      raise ValidationError, [ "Exercise is used in a routine" ]
    end
  end
end
