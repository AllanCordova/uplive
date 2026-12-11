# frozen_string_literal: true

module Auth
  SessionResult = Data.define(:user, :raw_token)
end
