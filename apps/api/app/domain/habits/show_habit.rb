# frozen_string_literal: true

module Habits
  class ShowHabit
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, today: Date.current)
      @repository.find(id, user_id:, today:)
    end
  end
end
