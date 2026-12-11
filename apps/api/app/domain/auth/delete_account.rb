# frozen_string_literal: true

module Auth
  class DeleteAccount
    def initialize(users:, sessions:)
      @users = users
      @sessions = sessions
    end

    def call(user_id:)
      @sessions.delete_all_for_user(user_id)
      @users.delete!(user_id)
      nil
    end
  end
end
