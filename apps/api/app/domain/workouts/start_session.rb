# frozen_string_literal: true

module Workouts
  class StartSession
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.start_session(user_id:, **attributes)
    end
  end
end
