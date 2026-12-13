# frozen_string_literal: true

module Nutrition
  class GetGoal
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.find_or_create_goal(user_id:)
    end
  end
end
