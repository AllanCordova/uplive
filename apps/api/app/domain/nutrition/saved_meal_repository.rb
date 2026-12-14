# frozen_string_literal: true

module Nutrition
  # Repository port for user-owned saved meals / recipes.
  module SavedMealRepository
    def list_saved_meals(user_id:) = raise(NotImplementedError)
    def find_saved_meal(id, user_id:) = raise(NotImplementedError)
    def create_saved_meal(user_id:, name:, notes:, default_servings:, items:) = raise(NotImplementedError)
    def update_saved_meal(id, user_id:, name:, notes:, default_servings:, items:) = raise(NotImplementedError)
    def delete_saved_meal(id, user_id:) = raise(NotImplementedError)
    def create_entries_batch(user_id:, occurred_on:, meal_slot:, items:) = raise(NotImplementedError)
  end
end
