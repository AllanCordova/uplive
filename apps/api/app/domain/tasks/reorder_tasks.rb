# frozen_string_literal: true

module Tasks
  class ReorderTasks
    def initialize(repository:)
      @repository = repository
    end

    def call(ids, user_id:)
      @repository.reorder(ids, user_id:)
    end
  end
end
