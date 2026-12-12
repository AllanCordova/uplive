# frozen_string_literal: true

module Workouts
  class ListSessions
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, status: nil)
      @repository.list_sessions(user_id:, status:)
    end
  end
end
