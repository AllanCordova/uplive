# frozen_string_literal: true

module Tasks
  class CreateTask
    def initialize(repository:)
      @repository = repository
    end

    def call(title:, description: nil)
      @repository.create(title:, description:)
    end
  end
end
