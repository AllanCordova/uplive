# frozen_string_literal: true

module Auth
  class RequestPasswordReset
    GENERIC_SUCCESS = "If that email exists, we sent reset instructions"

    def initialize(users:, mailer:)
      @users = users
      @mailer = mailer
    end

    def call(email:)
      issued = @users.issue_password_reset!(email)
      if issued
        @mailer.send_password_reset(
          email: issued.fetch(:email),
          name: issued.fetch(:name),
          raw_token: issued.fetch(:raw_token)
        )
      end
      GENERIC_SUCCESS
    end
  end
end
