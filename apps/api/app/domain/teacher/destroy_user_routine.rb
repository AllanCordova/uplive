# frozen_string_literal: true

module Teacher
  class DestroyUserRoutine
    def initialize(users:, destroy_routine:)
      @users = users
      @destroy_routine = destroy_routine
    end

    def call(user_id:, routine_id:)
      raise NotFoundError unless @users.find_by_id(user_id)

      @destroy_routine.call(routine_id, user_id:)
    end
  end
end
