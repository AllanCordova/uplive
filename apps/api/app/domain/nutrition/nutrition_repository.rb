# frozen_string_literal: true

module Nutrition
  module NutritionRepository
    def find_or_create_goal(user_id:) = raise NotImplementedError
    def update_goal(user_id:, **attributes) = raise NotImplementedError

    def list_foods(user_id:, query: nil, archived: false) = raise NotImplementedError
    def find_food(id, user_id:) = raise NotImplementedError
    def create_food(user_id:, **attributes) = raise NotImplementedError
    def update_food(id, user_id:, **attributes) = raise NotImplementedError
    def delete_food(id, user_id:) = raise NotImplementedError

    def list_entries(user_id:, date:) = raise NotImplementedError
    def list_entries_range(user_id:, start_date:, end_date:) = raise NotImplementedError
    def find_entry(id, user_id:) = raise NotImplementedError
    def create_entry(user_id:, **attributes) = raise NotImplementedError
    def update_entry(id, user_id:, **attributes) = raise NotImplementedError
    def delete_entry(id, user_id:) = raise NotImplementedError
    def copy_entries(user_id:, from_date:, to_date:, meal_slot: nil) = raise NotImplementedError
  end
end
