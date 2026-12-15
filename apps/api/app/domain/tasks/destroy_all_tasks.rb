# frozen_string_literal: true

module Tasks
  class DestroyAllTasks
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.delete_all(user_id:)
    end
  end
end
