# frozen_string_literal: true

module Nutrition
  # Resolves incoming saved meal items against user-owned foods or frozen snapshots.
  class SavedMealItemResolver
    def initialize(nutrition_repository:)
      @nutrition_repository = nutrition_repository
    end

    def call(user_id:, items:)
      list = Array(items)
      raise ValidationError, [ "Add at least one ingredient" ] if list.empty?

      list.each_with_index.map { |raw, index| resolve_item(user_id:, raw: raw.to_h.symbolize_keys, position: index) }
    end

    private

    def resolve_item(user_id:, raw:, position:)
      quantity = raw[:quantity].to_f
      raise ValidationError, [ "Ingredient quantity must be greater than 0" ] unless quantity.positive?

      if raw[:food_id].present?
        food = @nutrition_repository.find_food(raw[:food_id], user_id:)
        macros = MacroScaling.scale_food(food:, quantity:)
        return {
          food_id: food.id, name: food.name, quantity:, unit: food.serving_unit, position:, **macros
        }
      end

      name = raw[:name].to_s.strip
      raise ValidationError, [ "Ingredient name can't be blank" ] if name.empty?

      {
        food_id: nil,
        name:,
        quantity:,
        unit: raw[:unit].to_s.strip.presence || "serving",
        calories: non_negative(raw[:calories], "Calories"),
        protein_g: non_negative(raw[:protein_g], "Protein"),
        carbs_g: non_negative(raw[:carbs_g], "Carbs"),
        fat_g: non_negative(raw[:fat_g], "Fat"),
        position:
      }
    end

    def non_negative(value, label)
      amount = value.to_f.round(1)
      raise ValidationError, [ "#{label} must be 0 or greater" ] if amount.negative?

      amount
    end
  end
end
