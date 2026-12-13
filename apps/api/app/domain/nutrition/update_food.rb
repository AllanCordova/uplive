# frozen_string_literal: true

module Nutrition
  class UpdateFood
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, **attributes)
      @repository.update_food(id, user_id:, **attributes)
    end
  end
end
