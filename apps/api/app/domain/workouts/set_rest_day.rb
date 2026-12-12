# frozen_string_literal: true

module Workouts
  class SetRestDay
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, occurred_on:, rest:)
      @repository.set_rest_day(user_id:, occurred_on:, rest:)
    end
  end
end
