# frozen_string_literal: true

module Habits
  class DestroyHabit
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete(id, user_id:)
    end
  end
end
