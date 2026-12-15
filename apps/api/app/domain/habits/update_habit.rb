# frozen_string_literal: true

module Habits
  class UpdateHabit
    def initialize(repository:)
      @repository = repository
    end

    def call(id, user_id:, today: Date.current, **attributes)
      current = @repository.find(id, user_id:, today:)
      @repository.update(
        id,
        user_id:,
        today:,
        title: attributes.fetch(:title, current.title),
        description: attributes.key?(:description) ? attributes[:description] : current.description,
        color: attributes.fetch(:color, current.color),
        category: attributes.fetch(:category, current.category),
        schedule_days: attributes.fetch(:schedule_days, current.schedule_days),
        archived: attributes.fetch(:archived, current.archived),
        target_per_day: attributes.fetch(:target_per_day, current.target_per_day)
      )
    end
  end
end
