# frozen_string_literal: true

module Nutrition
  class UpdateGoal
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.update_goal(user_id:, **attributes)
    end
  end
end
