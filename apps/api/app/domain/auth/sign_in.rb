# frozen_string_literal: true

module Auth
  class SignIn
    GENERIC_FAILURE = "Invalid email or password"

    def initialize(users:, sessions:)
      @users = users
      @sessions = sessions
    end

    def call(email:, password:)
      user = @users.authenticate(email:, password:)
      raise UnauthorizedError, GENERIC_FAILURE unless user

      session = @sessions.create(user_id: user.id)
      SessionResult.new(user:, raw_token: session.fetch(:raw_token))
    end
  end
end
