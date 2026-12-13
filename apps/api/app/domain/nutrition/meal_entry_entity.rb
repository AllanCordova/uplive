# frozen_string_literal: true

module Nutrition
  MealEntryEntity = Data.define(
    :id, :food_id, :occurred_on, :meal_slot, :name, :image_url,
    :quantity, :unit, :calories, :protein_g, :carbs_g, :fat_g,
    :position, :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:, food_id:,
        occurred_on: occurred_on.iso8601,
        meal_slot:, name:, image_url:,
        quantity: quantity.to_f,
        unit:,
        calories: calories.to_f,
        protein_g: protein_g.to_f,
        carbs_g: carbs_g.to_f,
        fat_g: fat_g.to_f,
        position:, created_at:, updated_at:
      }
    end
  end
end
