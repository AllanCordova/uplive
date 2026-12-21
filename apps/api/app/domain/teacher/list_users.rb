# frozen_string_literal: true

module Teacher
  class ListUsers
    def initialize(users:)
      @users = users
    end

    def call
      @users.list
    end
  end
end
