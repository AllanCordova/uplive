# frozen_string_literal: true

module Auth
  class SignUp
    def initialize(users:, sessions:, mailer:)
      @users = users
      @sessions = sessions
      @mailer = mailer
    end

    def call(name:, email:, password:, password_confirmation:)
      raise ValidationError, "Password confirmation doesn't match" if password != password_confirmation

      user = @users.create(name:, email:, password:)
      raw_verification = @users.issue_email_verification!(user.id)
      @mailer.send_email_verification(email: user.email, name: user.name, raw_token: raw_verification)
      session = @sessions.create(user_id: user.id)
      SessionResult.new(user:, raw_token: session.fetch(:raw_token))
    end
  end
end
