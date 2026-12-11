# frozen_string_literal: true

module Auth
  class SignOut
    def initialize(sessions:)
      @sessions = sessions
    end

    def call(raw_token:)
      @sessions.delete_by_raw_token(raw_token) if raw_token.present?
      nil
    end
  end
end
