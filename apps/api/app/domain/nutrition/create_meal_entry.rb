# frozen_string_literal: true

module Nutrition
  class CreateMealEntry
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      if attributes[:food_id].present?
        food = @repository.find_food(attributes[:food_id], user_id:)
        quantity = attributes[:quantity] || food.serving_size
        scaled = MacroScaling.scale_food(food:, quantity:)
        @repository.create_entry(
          user_id:,
          food_id: food.id,
          occurred_on: attributes[:occurred_on],
          meal_slot: attributes[:meal_slot],
          name: food.name,
          quantity:,
          unit: food.serving_unit,
          **scaled
        )
      else
        @repository.create_entry(
          user_id:,
          food_id: nil,
          occurred_on: attributes[:occurred_on],
          meal_slot: attributes[:meal_slot],
          name: attributes[:name],
          quantity: attributes[:quantity] || 1,
          unit: attributes[:unit].presence || "serving",
          calories: attributes[:calories] || 0,
          protein_g: attributes[:protein_g] || 0,
          carbs_g: attributes[:carbs_g] || 0,
          fat_g: attributes[:fat_g] || 0
        )
      end
    end
  end
end
