# frozen_string_literal: true

module Nutrition
  class ListFoods
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, query: nil, archived: false)
      @repository.list_foods(user_id:, query:, archived:)
    end
  end
end
