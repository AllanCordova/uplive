# frozen_string_literal: true

module Nutrition
  class GetMealEntry
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.find_entry(id, user_id:)
    end
  end
end
