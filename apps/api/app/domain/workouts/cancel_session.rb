# frozen_string_literal: true

module Workouts
  class CancelSession
    def initialize(repository:, habit_port: nil)
      @repository = repository
      @habit_port = habit_port
    end

    def call(id, user_id:)
      session = @repository.cancel_session(id, user_id:)
      return session unless @habit_port && session.habit_incremented && session.linked_habit_id

      @habit_port.decrement_for_workout(
        habit_id: session.linked_habit_id,
        user_id:,
        occurred_on: session.occurred_on
      )
      @repository.mark_habit_incremented(session.id, user_id:, incremented: false)
    end
  end
end
