# frozen_string_literal: true

module Nutrition
  # Pure nutritional scaling and daily aggregation math.
  module MacroScaling
    module_function

    def scale_food(food:, quantity:)
      qty = quantity.to_f
      base = food.serving_size.to_f
      raise ValidationError, [ "Quantity must be greater than 0" ] unless qty.positive?
      raise ValidationError, [ "Serving size must be greater than 0" ] unless base.positive?

      ratio = qty / base
      {
        calories: (food.calories.to_f * ratio).round(1),
        protein_g: (food.protein_g.to_f * ratio).round(1),
        carbs_g: (food.carbs_g.to_f * ratio).round(1),
        fat_g: (food.fat_g.to_f * ratio).round(1)
      }
    end

    def sum_entries(entries)
      {
        calories: entries.sum { |entry| entry.calories.to_f }.round(1),
        protein_g: entries.sum { |entry| entry.protein_g.to_f }.round(1),
        carbs_g: entries.sum { |entry| entry.carbs_g.to_f }.round(1),
        fat_g: entries.sum { |entry| entry.fat_g.to_f }.round(1)
      }
    end
  end
end
