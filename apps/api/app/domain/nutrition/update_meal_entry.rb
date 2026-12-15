# frozen_string_literal: true

module Nutrition
  class UpdateMealEntry
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, **attributes)
      @repository.update_entry(id, user_id:, **attributes)
    end
  end
end
