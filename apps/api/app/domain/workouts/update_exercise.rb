# frozen_string_literal: true

module Workouts
  class UpdateExercise
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, **attributes)
      @repository.update_exercise(id, user_id:, **attributes)
    end
  end
end
