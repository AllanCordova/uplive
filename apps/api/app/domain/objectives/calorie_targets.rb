# frozen_string_literal: true

module Objectives
  # Mifflin-St Jeor with the same activity factors and goal deltas as the web helper.
  module CalorieTargets
    ACTIVITY = {
      "sedentary" => 1.2,
      "light" => 1.375,
      "moderate" => 1.55,
      "active" => 1.725,
      "very_active" => 1.9
    }.freeze
    DELTA = { "lose" => -400, "maintain" => 0, "gain" => 250 }.freeze
    WEEKLY_RATE = { "lose" => 0.5, "maintain" => 0.0, "gain" => 0.25 }.freeze

    module_function

    def estimate(sex:, age_years:, weight_kg:, height_cm:, activity:, direction:)
      offset = sex.to_s == "male" ? 5 : -161
      bmr = (10 * weight_kg.to_f) + (6.25 * height_cm.to_f) - (5 * age_years.to_i) + offset
      calories = [ 1200, (((bmr * ACTIVITY.fetch(activity.to_s)) + DELTA.fetch(direction.to_s)) / 10.0).round * 10 ].max
      protein = (calories * 0.3 / 4).round
      fat = (calories * 0.3 / 9).round
      carbs = [ ((calories - (protein * 4) - (fat * 9)) / 4.0).round, 0 ].max

      {
        calories_target: calories,
        protein_target_g: protein,
        carbs_target_g: carbs,
        fat_target_g: fat,
        goal_direction: direction.to_s,
        weekly_rate_kg: WEEKLY_RATE.fetch(direction.to_s)
      }
    end
  end
end
