# frozen_string_literal: true

module Nutrition
  NutritionGoalEntity = Data.define(
    :calories_target, :protein_target_g, :carbs_target_g, :fat_target_g,
    :goal_direction, :weekly_rate_kg, :updated_at
  ) do
    def as_json(*)
      {
        calories_target: calories_target.to_i,
        protein_target_g: protein_target_g.to_f,
        carbs_target_g: carbs_target_g.to_f,
        fat_target_g: fat_target_g.to_f,
        goal_direction:,
        weekly_rate_kg: weekly_rate_kg.to_f,
        updated_at:
      }
    end
  end
end
