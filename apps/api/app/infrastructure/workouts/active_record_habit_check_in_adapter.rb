# frozen_string_literal: true

module Workouts
  class ActiveRecordHabitCheckInAdapter
    include HabitCheckInPort

    def increment_for_workout(habit_id:, user_id:, occurred_on:)
      habit = Habit.active.find_by(id: habit_id, user_id:)
      return false unless habit&.scheduled_on?(occurred_on)

      check_in = HabitCheckIn.find_or_initialize_by(habit:, occurred_on:)
      current = check_in.count.to_i
      return false if current >= habit.target_per_day

      check_in.count = current + 1
      check_in.save!
      true
    end

    def decrement_for_workout(habit_id:, user_id:, occurred_on:)
      habit = Habit.find_by(id: habit_id, user_id:)
      return false unless habit

      check_in = HabitCheckIn.find_by(habit:, occurred_on:)
      return false unless check_in && check_in.count.to_i.positive?

      check_in.update!(count: check_in.count - 1)
      true
    end
  end
end
