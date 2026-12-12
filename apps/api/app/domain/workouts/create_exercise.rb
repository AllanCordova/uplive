# frozen_string_literal: true

module Workouts
  class CreateExercise
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.create_exercise(user_id:, **attributes)
    end
  end
end
