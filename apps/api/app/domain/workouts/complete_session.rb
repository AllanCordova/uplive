# frozen_string_literal: true

module Workouts
  class CompleteSession
    def initialize(repository:, habit_port: nil)
      @repository = repository
      @habit_port = habit_port
    end

    def call(id, user_id:, update_routine: false)
      session = @repository.complete_session(id, user_id:, update_routine:)
      return session unless @habit_port && session.linked_habit_id && !session.habit_incremented

      incremented = @habit_port.increment_for_workout(
        habit_id: session.linked_habit_id,
        user_id:,
        occurred_on: session.occurred_on
      )
      return session unless incremented

      @repository.mark_habit_incremented(session.id, user_id:, incremented: true)
    end
  end
end
