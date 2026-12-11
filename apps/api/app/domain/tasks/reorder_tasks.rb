# frozen_string_literal: true

module Tasks
  class ReorderTasks
    def initialize(repository:)
      @repository = repository
    end

    def call(ids)
      @repository.reorder(ids)
    end
  end
end
