# frozen_string_literal: true

module Nutrition
  class LogSavedMeal
    VALID_SLOTS = %w[breakfast lunch dinner snacks].freeze

    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, occurred_on:, meal_slot:, servings: 1)
      date = parse_date(occurred_on)
      slot = meal_slot.to_s
      raise ValidationError, [ "Meal slot is not included in the list" ] unless VALID_SLOTS.include?(slot)

      saved_meal = @repository.find_saved_meal(id, user_id:)
      raise ValidationError, [ "Saved meal has no ingredients to log" ] if saved_meal.items.empty?

      target_servings = servings.nil? ? 1.0 : servings.to_f
      scaled_items = MacroScaling.scale_saved_meal_items(saved_meal:, servings: target_servings)
      @repository.create_entries_batch(user_id:, occurred_on: date, meal_slot: slot, items: scaled_items)
    end

    private

    def parse_date(raw)
      return raw if raw.is_a?(Date)

      Date.iso8601(raw.to_s)
    rescue ArgumentError
      raise ValidationError, [ "Occurred on must be a valid YYYY-MM-DD date" ]
    end
  end
end
