# frozen_string_literal: true

module Habits
  class CreateHabit
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, today: Date.current, **attributes)
      @repository.create(
        user_id:,
        title: attributes.fetch(:title),
        description: attributes[:description],
        color: attributes.fetch(:color, "none"),
        category: attributes.fetch(:category, "general"),
        schedule_days: attributes.fetch(:schedule_days),
        target_per_day: attributes.fetch(:target_per_day, 1),
        today:
      )
    end
  end
end
