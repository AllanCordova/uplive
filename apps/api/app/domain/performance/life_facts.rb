# frozen_string_literal: true

module Performance
  LifeFacts = Data.define(
    :today, :strength_index, :strength_last_on, :practice_seconds, :milestones, :agility_last_on,
    :nutrition_percent, :linked_habit_percent, :vitality_last_on, :habit_percent, :task_percent,
    :discipline_last_on
  )
end
