# frozen_string_literal: true

module Nutrition
  # MacroFactor-inspired rolling energy-expenditure estimator and safe target suggestion.
  # Never auto-applies changes; returns an editable suggestion for explicit confirmation.
  module AdaptiveCalorieCalculator
    WINDOW_DAYS = 28
    MIN_FOOD_DAYS = 14
    MIN_WEIGHT_LOGS = 4
    MIN_SPAN_DAYS = 7
    KCAL_PER_KG = 7700.0
    MAX_WEEKLY_STEP_KCAL = 250
    MIN_SAFE_KCAL = 1200
    MAX_SAFE_KCAL = 5500

    module_function

    def build(as_of_date:, goal:, entries:, weight_logs:)
      window_start = as_of_date - (WINDOW_DAYS - 1)
      daily_calories = aggregate_daily_calories(entries, window_start:, as_of_date:)
      trend_logs = WeightTrendCalculator.apply(weight_logs)
      window_weights = trend_logs.select { |log| log.occurred_on >= window_start && log.occurred_on <= as_of_date }

      logged_food_days = daily_calories.size
      weight_logs_count = window_weights.size
      weight_span_days = weight_logs_count >= 2 ? (window_weights.last.occurred_on - window_weights.first.occurred_on).to_i : 0

      if logged_food_days < MIN_FOOD_DAYS || weight_logs_count < MIN_WEIGHT_LOGS || weight_span_days < MIN_SPAN_DAYS
        return insufficient(
          as_of_date:, goal:, logged_food_days:, weight_logs_count:, weight_span_days:
        )
      end

      avg_intake = (daily_calories.values.sum / logged_food_days.to_f).round(1)
      daily_weight_delta = (window_weights.last.trend_kg - window_weights.first.trend_kg) / weight_span_days.to_f
      weekly_weight_delta = (daily_weight_delta * 7.0).round(2)

      estimated_tdee = (avg_intake - (daily_weight_delta * KCAL_PER_KG)).round.clamp(MIN_SAFE_KCAL, MAX_SAFE_KCAL)
      suggested_kcal = compute_suggested_calories(estimated_tdee:, goal:)
      suggested_goal = suggest_macros(goal:, target_calories: suggested_kcal)
      delta_calories = suggested_kcal - goal.calories_target

      AdaptiveSuggestionEntity.new(
        status: "ready",
        as_of_date:,
        window_days: WINDOW_DAYS,
        logged_food_days:,
        required_food_days: MIN_FOOD_DAYS,
        weight_logs_count:,
        required_weight_logs: MIN_WEIGHT_LOGS,
        weight_span_days:,
        required_span_days: MIN_SPAN_DAYS,
        avg_intake_kcal: avg_intake,
        estimated_tdee_kcal: estimated_tdee,
        weekly_weight_delta_kg: weekly_weight_delta,
        current_goal: goal,
        suggested_goal:,
        delta_calories:,
        reason: build_reason(logged_food_days:, avg_intake:, weekly_weight_delta:, estimated_tdee:)
      )
    end

    def aggregate_daily_calories(entries, window_start:, as_of_date:)
      entries
        .select { |entry| entry.occurred_on >= window_start && entry.occurred_on <= as_of_date }
        .group_by(&:occurred_on)
        .transform_values { |day_entries| day_entries.sum { |e| e.calories.to_f } }
        .select { |_, kcal| kcal.positive? }
    end

    def compute_suggested_calories(estimated_tdee:, goal:)
      rate = goal.weekly_rate_kg.to_f.clamp(0.0, 1.0)
      desired_daily_delta = case goal.goal_direction
      when "lose" then -(rate * KCAL_PER_KG / 7.0)
      when "gain" then +(rate * KCAL_PER_KG / 7.0)
      else 0.0
      end

      raw_target = (estimated_tdee + desired_daily_delta).round
      min_step = goal.calories_target - MAX_WEEKLY_STEP_KCAL
      max_step = goal.calories_target + MAX_WEEKLY_STEP_KCAL
      clamped = raw_target.clamp(min_step, max_step).clamp(MIN_SAFE_KCAL, MAX_SAFE_KCAL)
      (clamped / 10.0).round * 10
    end

    def suggest_macros(goal:, target_calories:)
      protein_g = goal.protein_target_g.to_f.round(1)
      protein_kcal = protein_g * 4.0
      remaining_kcal = [ target_calories - protein_kcal, 0.0 ].max
      current_non_protein = (goal.carbs_target_g.to_f * 4.0) + (goal.fat_target_g.to_f * 9.0)
      carb_share = current_non_protein.positive? ? (goal.carbs_target_g.to_f * 4.0) / current_non_protein : 0.65

      carbs_g = ((remaining_kcal * carb_share) / 4.0).round(1)
      fat_g = ((remaining_kcal * (1.0 - carb_share)) / 9.0).round(1)

      {
        calories_target: target_calories,
        protein_target_g: protein_g,
        carbs_target_g: carbs_g,
        fat_target_g: fat_g
      }
    end

    def insufficient(as_of_date:, goal:, logged_food_days:, weight_logs_count:, weight_span_days:)
      AdaptiveSuggestionEntity.new(
        status: "insufficient_data",
        as_of_date:,
        window_days: WINDOW_DAYS,
        logged_food_days:,
        required_food_days: MIN_FOOD_DAYS,
        weight_logs_count:,
        required_weight_logs: MIN_WEIGHT_LOGS,
        weight_span_days:,
        required_span_days: MIN_SPAN_DAYS,
        avg_intake_kcal: nil,
        estimated_tdee_kcal: nil,
        weekly_weight_delta_kg: nil,
        current_goal: goal,
        suggested_goal: nil,
        delta_calories: nil,
        reason: "Log at least #{MIN_FOOD_DAYS} food days and #{MIN_WEIGHT_LOGS} weights spanning #{MIN_SPAN_DAYS}+ days in the last #{WINDOW_DAYS} days to unlock adaptive calorie suggestions."
      )
    end

    def build_reason(logged_food_days:, avg_intake:, weekly_weight_delta:, estimated_tdee:)
      sign = weekly_weight_delta >= 0 ? "+" : ""
      "Based on #{logged_food_days} logged days (avg #{avg_intake.round} kcal/day) and a #{sign}#{weekly_weight_delta} kg/wk weight trend, your estimated expenditure is ~#{estimated_tdee} kcal/day."
    end
  end
end
