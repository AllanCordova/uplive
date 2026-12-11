# frozen_string_literal: true

module Auth
  class ResendEmailVerification
    def initialize(users:, mailer:)
      @users = users
      @mailer = mailer
    end

    def call(user_id:)
      user = @users.find_by_id(user_id)
      raise UnauthorizedError unless user
      return user if user.email_verified

      raw_token = @users.issue_email_verification!(user.id)
      @mailer.send_email_verification(email: user.email, name: user.name, raw_token:)
      user
    end
  end
end
