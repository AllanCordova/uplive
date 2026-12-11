# frozen_string_literal: true

module Tasks
  class ShowTask
    def initialize(repository:)
      @repository = repository
    end

    def call(id)
      @repository.find(id)
    end
  end
end
