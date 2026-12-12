# frozen_string_literal: true

module Workouts
  class DestroyRoutine
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete_routine(id, user_id:)
    end
  end
end
