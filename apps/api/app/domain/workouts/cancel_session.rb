# frozen_string_literal: true

module Workouts
  class CancelSession
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.cancel_session(id, user_id:)
    end
  end
end
