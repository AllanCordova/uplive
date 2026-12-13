# frozen_string_literal: true

module Nutrition
  class DestroyMealEntry
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete_entry(id, user_id:)
    end
  end
end
