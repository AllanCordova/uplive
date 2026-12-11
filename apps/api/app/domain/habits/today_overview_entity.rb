# frozen_string_literal: true

module Habits
  TodayOverviewEntity = Data.define(:due_today, :completed_today, :habits) do
    def as_json(*)
      {
        due_today:,
        completed_today:,
        habits: habits.map do |habit|
          {
            id: habit.id,
            title: habit.title,
            today_count: habit.today_count,
            target_per_day: habit.target_per_day,
            current_streak: habit.current_streak,
            completed_today: habit.today_count >= habit.target_per_day
          }
        end
      }
    end
  end
end
