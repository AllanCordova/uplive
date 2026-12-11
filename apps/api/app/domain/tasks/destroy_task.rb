# frozen_string_literal: true

module Tasks
  class DestroyTask
    def initialize(repository:)
      @repository = repository
    end

    def call(id)
      @repository.delete(id)
    end
  end
end
