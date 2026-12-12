# frozen_string_literal: true

module Workouts
  class CompleteSession
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, update_routine: false)
      @repository.complete_session(id, user_id:, update_routine:)
    end
  end
end
