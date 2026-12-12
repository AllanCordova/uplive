# frozen_string_literal: true

module Workouts
  class ShowRoutine
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.find_routine(id, user_id:)
    end
  end
end
