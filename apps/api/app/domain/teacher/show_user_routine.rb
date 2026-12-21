# frozen_string_literal: true

module Teacher
  class ShowUserRoutine
    def initialize(users:, show_routine:)
      @users = users
      @show_routine = show_routine
    end

    def call(user_id:, routine_id:)
      raise NotFoundError unless @users.find_by_id(user_id)

      @show_routine.call(routine_id, user_id:)
    end
  end
end
