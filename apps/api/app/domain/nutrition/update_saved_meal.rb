# frozen_string_literal: true

module Nutrition
  class UpdateSavedMeal
    def initialize(repository:, nutrition_repository:)
      @repository = repository
      @resolver = SavedMealItemResolver.new(nutrition_repository:)
    end

    def call(id, user_id:, name:, notes: nil, default_servings: 1, items: [])
      clean_name = name.to_s.strip
      raise ValidationError, [ "Name can't be blank" ] if clean_name.empty?

      servings = default_servings.nil? ? 1.0 : default_servings.to_f
      raise ValidationError, [ "Default servings must be greater than 0" ] unless servings.positive?

      resolved_items = @resolver.call(user_id:, items:)
      @repository.update_saved_meal(
        id,
        user_id:,
        name: clean_name,
        notes: notes.to_s.strip.presence,
        default_servings: servings,
        items: resolved_items
      )
    end
  end
end
