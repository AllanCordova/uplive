# frozen_string_literal: true

module Habits
  HabitStatsEntity = Data.define(
    :habit_id,
    :month,
    :days,
    :completion_rate_7d,
    :completion_rate_30d,
    :current_streak,
    :best_streak
  ) do
    def as_json(*)
      {
        habit_id:,
        month:,
        days: days.map do |day|
          {
            date: day[:date].iso8601,
            status: day[:status],
            scheduled: day[:scheduled]
          }
        end,
        completion_rate_7d:,
        completion_rate_30d:,
        current_streak:,
        best_streak:
      }
    end
  end
end
