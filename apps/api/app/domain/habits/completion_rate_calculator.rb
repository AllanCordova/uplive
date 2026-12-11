# frozen_string_literal: true

require "set"

module Habits
  # Completion rate over scheduled days in a window (past + today only).
  module CompletionRateCalculator
    module_function

    def call(schedule_days:, completed_dates:, from:, to:, today:)
      completed = completed_dates.to_set
      end_day = [ to, today ].min
      return 0.0 if end_day < from

      scheduled = (from..end_day).count { |day| schedule_days.include?(day.wday) }
      return 0.0 if scheduled.zero?

      done = (from..end_day).count do |day|
        schedule_days.include?(day.wday) && completed.include?(day)
      end
      (done.to_f / scheduled).round(4)
    end
  end
end
