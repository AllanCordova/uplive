# frozen_string_literal: true

module Auth
  class ResetPassword
    def initialize(users:, sessions:)
      @users = users
      @sessions = sessions
    end

    def call(raw_token:, password:, password_confirmation:)
      raise ValidationError, "Password confirmation doesn't match" if password != password_confirmation

      user = @users.reset_password!(raw_token:, password:)
      raise ValidationError, "Invalid or expired reset link" unless user

      @sessions.delete_all_for_user(user.id)
      user
    end
  end
end
