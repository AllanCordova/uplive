# frozen_string_literal: true

module Workouts
  class ShowExercise
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.find_exercise(id, user_id:)
    end
  end
end
