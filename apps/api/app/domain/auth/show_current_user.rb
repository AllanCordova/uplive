# frozen_string_literal: true

module Auth
  class ShowCurrentUser
    def initialize(sessions:)
      @sessions = sessions
    end

    def call(raw_token:)
      user = @sessions.find_user_by_raw_token(raw_token)
      raise UnauthorizedError unless user

      user
    end
  end
end
