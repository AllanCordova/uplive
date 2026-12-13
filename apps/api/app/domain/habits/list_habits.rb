# frozen_string_literal: true

module Habits
  class ListHabits
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, archived: false, today: Date.current)
      @repository.list(user_id:, archived:, today:)
    end
  end
end
