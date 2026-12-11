# frozen_string_literal: true

module Auth
  class ChangePassword
    def initialize(users:, sessions:)
      @users = users
      @sessions = sessions
    end

    def call(user_id:, current_password:, password:, password_confirmation:)
      raise ValidationError, "Password confirmation doesn't match" if password != password_confirmation

      user = @users.change_password!(
        user_id:,
        current_password:,
        password:
      )
      @sessions.delete_all_for_user(user.id)
      user
    end
  end
end
