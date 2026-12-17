# frozen_string_literal: true

module Objectives
  module NutritionPlan
    module_function

    def build(body:, nutrition:)
      profile = body.to_h.symbolize_keys
      diet = nutrition.to_h.symbolize_keys
      goal = CalorieTargets.estimate(
        sex: profile[:sex],
        age_years: profile[:age_years],
        weight_kg: profile[:weight_kg],
        height_cm: profile[:height_cm],
        activity: diet[:activity],
        direction: diet[:direction]
      )
      meals = MealPlan.build(
        calorie_target: goal[:calories_target],
        pattern: diet[:pattern],
        avoid: diet[:avoid],
        meals: diet[:meals]
      )

      {
        settings: {
          sex: profile[:sex].to_s,
          age_years: profile[:age_years].to_i,
          height_cm: profile[:height_cm].to_f
        },
        weight_kg: profile[:weight_kg].to_f.round(2),
        goal:,
        foods: foods_for(meals),
        meals:
      }
    end

    def foods_for(meals)
      meals.flat_map { |meal| meal[:items] }.uniq { |item| item[:slug] }.map do |item|
        food = MealPlan.staple(item[:slug])
        {
          name: food.name,
          serving_size: food.serving_size,
          serving_unit: food.serving_unit,
          calories: food.calories,
          protein_g: food.protein_g,
          carbs_g: food.carbs_g,
          fat_g: food.fat_g,
          source: "starter",
          external_id: food.external_id
        }
      end
    end
  end
end
