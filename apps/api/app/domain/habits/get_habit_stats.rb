# frozen_string_literal: true

module Habits
  class GetHabitStats
    def initialize(repository:)
      @repository = repository
    end

    def call(habit_id:, user_id:, month:, today: Date.current)
      habit = @repository.find(habit_id, user_id:, today:)
      from = Date.new(month.year, month.month, 1)
      to = from.end_of_month
      window_start = [ from, today - 400 ].min

      check_ins = @repository.list_check_ins(
        habit_id:,
        user_id:,
        from: window_start,
        to: [ to, today ].max
      )
      completed_dates = check_ins.select(&:completed).map(&:occurred_on)

      HabitStatsEntity.new(

        habit_id: habit.id,
        month: month.strftime("%Y-%m"),
        days: HistoryBuilder.build(
          schedule_days: habit.schedule_days,
          completed_dates:,
          from:,
          to:,
          today:
        ),
        completion_rate_7d: CompletionRateCalculator.call(
          schedule_days: habit.schedule_days,
          completed_dates:,
          from: today - 6,
          to: today,
          today:
        ),
        completion_rate_30d: CompletionRateCalculator.call(
          schedule_days: habit.schedule_days,
          completed_dates:,
          from: today - 29,
          to: today,
          today:
        ),
        current_streak: habit.current_streak,
        best_streak: habit.best_streak
      )
    end
  end
end
