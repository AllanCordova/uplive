# frozen_string_literal: true

module Workouts
  class ShowSession
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.find_session(id, user_id:)
    end
  end
end
