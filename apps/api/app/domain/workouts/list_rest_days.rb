# frozen_string_literal: true

module Workouts
  class ListRestDays
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.list_rest_days(user_id:)
    end
  end
end
