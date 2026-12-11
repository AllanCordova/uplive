# frozen_string_literal: true

module Tasks
  class CreateTask
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, title:, description: nil)
      @repository.create(user_id:, title:, description:)
    end
  end
end
