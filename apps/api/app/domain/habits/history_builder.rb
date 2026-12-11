# frozen_string_literal: true

require "set"

module Habits
  # Builds per-day history statuses for a month (or date range).
  module HistoryBuilder
    module_function

    STATUSES = %w[completed missed skipped pending upcoming].freeze

    def build(schedule_days:, completed_dates:, from:, to:, today:)
      completed = completed_dates.to_set
      (from..to).map do |date|
        {
          date: date,
          status: status_for(date, schedule_days, completed, today),
          scheduled: schedule_days.include?(date.wday)
        }
      end
    end

    def status_for(date, schedule_days, completed, today)
      return "skipped" unless schedule_days.include?(date.wday)
      return "completed" if completed.include?(date)
      return "upcoming" if date > today
      return "pending" if date == today

      "missed"
    end
  end
end
