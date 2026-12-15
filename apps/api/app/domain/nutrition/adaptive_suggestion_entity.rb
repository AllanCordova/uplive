# frozen_string_literal: true

module Nutrition
  AdaptiveSuggestionEntity = Data.define(
    :status, :as_of_date, :window_days,
    :logged_food_days, :required_food_days,
    :weight_logs_count, :required_weight_logs,
    :weight_span_days, :required_span_days,
    :avg_intake_kcal, :estimated_tdee_kcal, :weekly_weight_delta_kg,
    :current_goal, :suggested_goal, :delta_calories, :reason
  ) do
    def as_json(*)
      {
        status:,
        as_of_date: as_of_date.iso8601,
        window_days:,
        logged_food_days:,
        required_food_days:,
        weight_logs_count:,
        required_weight_logs:,
        weight_span_days:,
        required_span_days:,
        avg_intake_kcal:,
        estimated_tdee_kcal:,
        weekly_weight_delta_kg:,
        current_goal: current_goal.as_json,
        suggested_goal:,
        delta_calories:,
        reason:
      }
    end
  end
end
