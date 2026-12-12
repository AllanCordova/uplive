# frozen_string_literal: true

module Workouts
  class ListRoutines
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, archived: false)
      @repository.list_routines(user_id:, archived:)
    end
  end
end
