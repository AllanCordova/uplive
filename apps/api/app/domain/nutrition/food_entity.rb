# frozen_string_literal: true

module Nutrition
  FoodEntity = Data.define(
    :id, :name, :brand, :serving_size, :serving_unit,
    :calories, :protein_g, :carbs_g, :fat_g,
    :source, :external_id, :image_url, :archived, :recent, :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:, name:, brand:,
        serving_size: serving_size.to_f,
        serving_unit:,
        calories: calories.to_f,
        protein_g: protein_g.to_f,
        carbs_g: carbs_g.to_f,
        fat_g: fat_g.to_f,
        source:, external_id:, image_url:, archived:, recent:,
        created_at:, updated_at:
      }
    end
  end
end
