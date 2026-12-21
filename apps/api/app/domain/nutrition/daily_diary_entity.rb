# frozen_string_literal: true

module Nutrition
  DailyDiaryEntity = Data.define(
    :date, :goal, :totals, :entries, :workout_kcal, :basal_kcal, :workout_note,
    :profile_complete, :include_workout_calories_in_target, :displayed_calories_target
  ) do
    def as_json(*)
      {
        date: date.iso8601,
        goal: goal.as_json,
        totals:,
        entries: entries.map(&:as_json),
        workout_kcal:,
        basal_kcal:,
        workout_note:,
        profile_complete:,
        include_workout_calories_in_target:,
        displayed_calories_target:
      }
    end
  end
end
