# frozen_string_literal: true

module Teacher
  class ListUserHabits
    def initialize(users:, list_habits:)
      @users = users
      @list_habits = list_habits
    end

    def call(user_id, today:)
      raise NotFoundError unless @users.find_by_id(user_id)

      @list_habits.call(user_id:, archived: false, today:)
    end
  end
end
