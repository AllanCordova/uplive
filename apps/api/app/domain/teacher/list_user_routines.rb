# frozen_string_literal: true

module Teacher
  class ListUserRoutines
    def initialize(users:, list_routines:)
      @users = users
      @list_routines = list_routines
    end

    def call(user_id)
      raise NotFoundError unless @users.find_by_id(user_id)

      @list_routines.call(user_id:, archived: false)
    end
  end
end
