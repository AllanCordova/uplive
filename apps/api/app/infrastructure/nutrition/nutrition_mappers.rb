# frozen_string_literal: true

module Nutrition
  module NutritionMappers
    def to_goal(row)
      NutritionGoalEntity.new(
        calories_target: row.calories_target,
        protein_target_g: row.protein_target_g,
        carbs_target_g: row.carbs_target_g,
        fat_target_g: row.fat_target_g,
        goal_direction: row.goal_direction,
        weekly_rate_kg: row.weekly_rate_kg,
        updated_at: row.updated_at
      )
    end

    def to_food(row, recent: false)
      FoodEntity.new(
        id: row.id, name: row.name, brand: row.brand,
        serving_size: row.serving_size, serving_unit: row.serving_unit,
        calories: row.calories, protein_g: row.protein_g,
        carbs_g: row.carbs_g, fat_g: row.fat_g,
        source: row.source, external_id: row.external_id, image_url: row.image_url,
        archived: row.archived, recent:,
        created_at: row.created_at, updated_at: row.updated_at
      )
    end

    def to_entry(row)
      MealEntryEntity.new(
        id: row.id, food_id: row.food_id, occurred_on: row.occurred_on,
        meal_slot: row.meal_slot, name: row.name, image_url: row.food&.image_url,
        quantity: row.quantity, unit: row.unit,
        calories: row.calories, protein_g: row.protein_g,
        carbs_g: row.carbs_g, fat_g: row.fat_g,
        position: row.position, created_at: row.created_at, updated_at: row.updated_at
      )
    end
  end
end
