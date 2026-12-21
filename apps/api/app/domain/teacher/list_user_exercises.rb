# frozen_string_literal: true

module Teacher
  class ListUserExercises
    def initialize(users:, list_exercises:)
      @users = users
      @list_exercises = list_exercises
    end

    def call(user_id)
      raise NotFoundError unless @users.find_by_id(user_id)

      @list_exercises.call(user_id:, archived: false)
    end
  end
end
