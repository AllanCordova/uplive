# frozen_string_literal: true

module Nutrition
  SavedMealEntity = Data.define(
    :id, :name, :notes, :default_servings,
    :items, :per_serving, :totals,
    :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:, name:, notes:,
        default_servings: default_servings.to_f,
        items: items.map(&:as_json),
        per_serving:,
        totals:,
        created_at:, updated_at:
      }
    end
  end
end
