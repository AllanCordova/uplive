# frozen_string_literal: true

module Teacher
  class CreateUserRoutine
    def initialize(users:, create_routine:)
      @users = users
      @create_routine = create_routine
    end

    def call(user_id:, **attributes)
      raise NotFoundError unless @users.find_by_id(user_id)

      @create_routine.call(user_id:, **attributes)
    end
  end
end
