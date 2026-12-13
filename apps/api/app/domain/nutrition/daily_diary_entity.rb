# frozen_string_literal: true

module Nutrition
  DailyDiaryEntity = Data.define(:date, :goal, :totals, :entries) do
    def as_json(*)
      {
        date: date.iso8601,
        goal: goal.as_json,
        totals:,
        entries: entries.map(&:as_json)
      }
    end
  end
end
