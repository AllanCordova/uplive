# frozen_string_literal: true

module Tasks
  class DestroyAllTasks
    def initialize(repository:)
      @repository = repository
    end

    def call
      @repository.delete_all
    end
  end
end
