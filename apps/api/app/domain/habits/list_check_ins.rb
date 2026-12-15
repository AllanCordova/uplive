# frozen_string_literal: true

module Habits
  class ListCheckIns
    def initialize(repository:)
      @repository = repository
    end

    def call(habit_id:, user_id:, from:, to:)
      @repository.list_check_ins(habit_id:, user_id:, from:, to:)
    end
  end
end
