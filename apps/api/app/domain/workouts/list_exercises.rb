# frozen_string_literal: true

module Workouts
  class ListExercises
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, archived: false)
      @repository.list_exercises(user_id:, archived:)
    end
  end
end
