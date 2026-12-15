# frozen_string_literal: true

module Workouts
  # Port allowing Workouts use cases to record or undo an automatic check-in
  # on a linked habit without coupling to Habits persistence internals.
  module HabitCheckInPort
    def increment_for_workout(habit_id:, user_id:, occurred_on:)
      raise NotImplementedError
    end

    def decrement_for_workout(habit_id:, user_id:, occurred_on:)
      raise NotImplementedError
    end
  end
end
