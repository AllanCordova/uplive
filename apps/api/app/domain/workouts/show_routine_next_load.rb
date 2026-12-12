# frozen_string_literal: true

module Workouts
  class ShowRoutineNextLoad
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.next_load(id, user_id:)
    end
  end
end
