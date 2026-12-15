# frozen_string_literal: true

module Auth
  class VerifyEmail
    def initialize(users:)
      @users = users
    end

    def call(raw_token:)
      user = @users.verify_email!(raw_token)
      raise ValidationError, "Invalid or expired verification link" unless user

      user
    end
  end
end
