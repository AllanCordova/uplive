# frozen_string_literal: true

module Tasks
  class UpdateTask
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, **attributes)
      current = @repository.find(id, user_id:)
      @repository.update(
        id,
        user_id:,
        title: attributes.fetch(:title, current.title),
        description: attributes.key?(:description) ? attributes[:description] : current.description,
        status: attributes.fetch(:status, current.status),
        due_at: attributes.key?(:due_at) ? attributes[:due_at] : current.due_at,
        priority: attributes.fetch(:priority, current.priority),
        starred: attributes.fetch(:starred, current.starred),
        color: attributes.fetch(:color, current.color)
      )
    end
  end
end
