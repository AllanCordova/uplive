# frozen_string_literal: true

module Nutrition
  class CopyMeals
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, from_date:, to_date:, meal_slot: nil)
      raise ValidationError, [ "Source and target dates must differ" ] if from_date == to_date

      @repository.copy_entries(user_id:, from_date:, to_date:, meal_slot:)
    end
  end
end
