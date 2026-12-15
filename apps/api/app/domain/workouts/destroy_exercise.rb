# frozen_string_literal: true

module Workouts
  class DestroyExercise
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete_exercise(id, user_id:)
    end
  end
end
