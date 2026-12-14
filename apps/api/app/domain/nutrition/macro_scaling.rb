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

    def scale_entry(entry:, quantity:)
      qty = quantity.to_f
      base = entry.quantity.to_f
      raise ValidationError, [ "Quantity must be greater than 0" ] unless qty.positive?
      raise ValidationError, [ "Base quantity must be greater than 0" ] unless base.positive?

      ratio = qty / base
      {
        calories: (entry.calories.to_f * ratio).round(1),
        protein_g: (entry.protein_g.to_f * ratio).round(1),
        carbs_g: (entry.carbs_g.to_f * ratio).round(1),
        fat_g: (entry.fat_g.to_f * ratio).round(1)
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

    def per_serving(items, default_servings:)
      servings = default_servings.to_f
      raise ValidationError, [ "Default servings must be greater than 0" ] unless servings.positive?

      totals = sum_entries(items)
      {
        calories: (totals[:calories] / servings).round(1),
        protein_g: (totals[:protein_g] / servings).round(1),
        carbs_g: (totals[:carbs_g] / servings).round(1),
        fat_g: (totals[:fat_g] / servings).round(1)
      }
    end

    def scale_saved_meal_items(saved_meal:, servings:)
      target_servings = servings.to_f
      base_servings = saved_meal.default_servings.to_f
      raise ValidationError, [ "Servings must be greater than 0" ] unless target_servings.positive?
      raise ValidationError, [ "Default servings must be greater than 0" ] unless base_servings.positive?

      factor = target_servings / base_servings
      saved_meal.items.map do |item|
        scaled_qty = [ (item.quantity.to_f * factor).round(2), 0.01 ].max
        {
          food_id: item.food_id,
          name: item.name,
          quantity: scaled_qty,
          unit: item.unit,
          calories: (item.calories.to_f * factor).round(1),
          protein_g: (item.protein_g.to_f * factor).round(1),
          carbs_g: (item.carbs_g.to_f * factor).round(1),
          fat_g: (item.fat_g.to_f * factor).round(1)
        }
      end
    end
  end
end
