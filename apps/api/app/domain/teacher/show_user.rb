# frozen_string_literal: true

module Teacher
  class ShowUser
    def initialize(users:)
      @users = users
    end

    def call(user_id)
      user = @users.find_by_id(user_id)
      raise NotFoundError unless user

      user
    end
  end
end
