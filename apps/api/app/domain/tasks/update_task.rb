# frozen_string_literal: true

module Tasks
  class UpdateTask
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, title:, description: nil)
      @repository.update(id, user_id:, title:, description:)
    end
  end
end
