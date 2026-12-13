# frozen_string_literal: true

module Habits
  class GetTodayOverview
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, today: Date.current)
      habits = @repository.list(user_id:, archived: false, today:).select do |habit|
        habit.schedule_days.include?(today.wday)
      end
      completed = habits.count { |habit| habit.today_count >= habit.target_per_day }

      TodayOverviewEntity.new(
        due_today: habits.size,
        completed_today: completed,
        habits:
      )
    end
  end
end
