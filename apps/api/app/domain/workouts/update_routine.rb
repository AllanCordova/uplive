# frozen_string_literal: true

module Workouts
  class UpdateRoutine
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, **attributes)
      @repository.update_routine(id, user_id:, **attributes)
    end
  end
end
