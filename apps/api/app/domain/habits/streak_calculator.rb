# frozen_string_literal: true

module Habits
  # Pure streak rules for a habit schedule and completed dates.
  module StreakCalculator
    module_function

    def current_streak(schedule_days:, completed_dates:, today:, target_met_on:)
      day = anchor_day(schedule_days, today)
      streak = 0

      loop do
        break unless schedule_days.include?(day.wday)
        break unless target_met_on.call(day)

        streak += 1
        day = previous_scheduled_day(schedule_days, day)
        break if day.nil?
      end

      streak
    end

    def best_streak(schedule_days:, completed_dates:, today:, target_met_on:)
      return 0 if schedule_days.empty?

      start = [ completed_dates.min, today - 400 ].compact.min || today
      best = 0
      run = 0
      day = start

      while day <= today
        if schedule_days.include?(day.wday)
          if target_met_on.call(day)
            run += 1
            best = run if run > best
          else
            run = 0
          end
        end
        day += 1
      end

      best
    end

    def anchor_day(schedule_days, today)
      day = today
      return day if schedule_days.include?(day.wday)

      7.times do
        day -= 1
        return day if schedule_days.include?(day.wday)
      end
      today
    end

    def previous_scheduled_day(schedule_days, day)
      cursor = day - 1
      7.times do
        return cursor if schedule_days.include?(cursor.wday)

        cursor -= 1
      end
      nil
    end
  end
end
