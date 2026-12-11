# frozen_string_literal: true

module Habits
  class ListHabits
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, archived: false)
      @repository.list(user_id:, archived:)
    end
  end
end
