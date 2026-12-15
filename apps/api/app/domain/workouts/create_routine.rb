# frozen_string_literal: true

module Workouts
  class CreateRoutine
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.create_routine(user_id:, **attributes)
    end
  end
end
