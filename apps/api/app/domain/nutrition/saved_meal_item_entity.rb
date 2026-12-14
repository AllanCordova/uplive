# frozen_string_literal: true

module Nutrition
  SavedMealItemEntity = Data.define(
    :id, :food_id, :name, :image_url,
    :quantity, :unit, :calories, :protein_g, :carbs_g, :fat_g, :position
  ) do
    def as_json(*)
      {
        id:, food_id:, name:, image_url:,
        quantity: quantity.to_f,
        unit:,
        calories: calories.to_f,
        protein_g: protein_g.to_f,
        carbs_g: carbs_g.to_f,
        fat_g: fat_g.to_f,
        position:
      }
    end
  end
end
