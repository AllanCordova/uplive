# frozen_string_literal: true

module Habits
  class SetCheckIn
    def initialize(repository:)
      @repository = repository
    end

    def call(habit_id:, user_id:, occurred_on:, count:)
      @repository.set_check_in(habit_id:, user_id:, occurred_on:, count:)
    end
  end
end
