# frozen_string_literal: true

module Nutrition
  class DestroyFood
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:)
      @repository.delete_food(id, user_id:)
    end
  end
end
