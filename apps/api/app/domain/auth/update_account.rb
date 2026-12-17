# frozen_string_literal: true

module Auth
  class UpdateAccount
    def initialize(users:, mailer:)
      @users = users
      @mailer = mailer
    end

    def call(user_id:, name:, email:)
      previous = @users.find_by_id(user_id)
      raise UnauthorizedError, "Sign in required" unless previous

      user = @users.update_account!(user_id:, name:, email:)
      return user if user.email == previous.email

      raw = @users.issue_email_verification!(user.id)
      @mailer.send_email_verification(email: user.email, name: user.name, raw_token: raw)
      user
    end
  end
end
