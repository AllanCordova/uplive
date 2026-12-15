# frozen_string_literal: true

module Habits
  class ReorderHabits
    def initialize(repository:)
      @repository = repository
    end

    def call(ids, user_id:, today: Date.current)
      @repository.reorder(ids, user_id:, today:)
    end
  end
end
