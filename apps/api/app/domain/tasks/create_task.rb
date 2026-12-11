# frozen_string_literal: true

module Tasks
  class CreateTask
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.create(
        user_id:,
        title: attributes.fetch(:title),
        description: attributes[:description],
        status: attributes.fetch(:status, "pending"),
        due_at: attributes[:due_at],
        priority: attributes.fetch(:priority, "none"),
        starred: attributes.fetch(:starred, false),
        color: attributes.fetch(:color, "none")
      )
    end
  end
end
