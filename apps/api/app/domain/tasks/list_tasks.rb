# frozen_string_literal: true

module Tasks
  class ListTasks
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.list(user_id:)
    end
  end
end
