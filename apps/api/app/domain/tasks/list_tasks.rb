# frozen_string_literal: true

module Tasks
  class ListTasks
    def initialize(repository:)
      @repository = repository
    end

    def call
      @repository.list
    end
  end
end
