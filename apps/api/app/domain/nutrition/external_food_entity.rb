# frozen_string_literal: true

module Nutrition
  ExternalFoodEntity = Data.define(
    :external_id, :name, :brand, :image_url, :serving_size, :serving_unit,
    :calories, :protein_g, :carbs_g, :fat_g
  ) do
    def as_json(*)
      {
        external_id:, name:, brand:, image_url:,
        serving_size: serving_size.to_f,
        serving_unit:,
        calories: calories.to_f,
        protein_g: protein_g.to_f,
        carbs_g: carbs_g.to_f,
        fat_g: fat_g.to_f
      }
    end
  end
end
