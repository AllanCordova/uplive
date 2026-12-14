# frozen_string_literal: true

module Nutrition
  class DestroySavedMeal
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete_saved_meal(id, user_id:)
    end
  end
end
