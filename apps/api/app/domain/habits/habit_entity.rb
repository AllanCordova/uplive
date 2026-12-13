# frozen_string_literal: true

module Habits
  HabitEntity = Data.define(
    :id,
    :title,
    :description,
    :color,
    :category,
    :schedule_days,
    :archived,
    :position,
    :target_per_day,
    :current_streak,
    :best_streak,
    :today_count,
    :created_at,
    :updated_at
  ) do
    def as_json(*)
      to_h
    end
  end
end
