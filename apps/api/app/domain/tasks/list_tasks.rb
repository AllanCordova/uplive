# frozen_string_literal: true

module Tasks
  class ListTasks
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, query: ListQuery.new)
      @repository.list(user_id:, query:)
    end
  end
end
