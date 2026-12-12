# frozen_string_literal: true

module Workouts
  class UpdateSessionSet
    def initialize(repository:)
      @repository = repository
    end

    def call(session_id:, set_id:, user_id:, **attributes)
      @repository.update_set(session_id:, set_id:, user_id:, **attributes)
    end
  end
end
