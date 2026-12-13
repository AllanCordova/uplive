# frozen_string_literal: true

module Nutrition
  class CreateFood
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.create_food(user_id:, **attributes)
    end
  end
end
