# frozen_string_literal: true

module Nutrition
  class GetAdaptiveSuggestion
    def initialize(nutrition_repository:, body_weight_repository:)
      @nutrition_repository = nutrition_repository
      @body_weight_repository = body_weight_repository
    end

    def call(user_id:, as_of_date: Date.current)
      window_start = as_of_date - (AdaptiveCalorieCalculator::WINDOW_DAYS - 1)
      goal = @nutrition_repository.find_or_create_goal(user_id:)
      entries = @nutrition_repository.list_entries_range(user_id:, start_date: window_start, end_date: as_of_date)
      # Pull an extra 30-day warmup window for smooth EMA start values.
      weight_logs = @body_weight_repository.list_body_weights(
        user_id:, start_date: window_start - 30, end_date: as_of_date
      )

      AdaptiveCalorieCalculator.build(as_of_date:, goal:, entries:, weight_logs:)
    end
  end
end
