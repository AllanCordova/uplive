# frozen_string_literal: true

module Nutrition
  class ListSavedMeals
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.list_saved_meals(user_id:)
    end
  end
end
