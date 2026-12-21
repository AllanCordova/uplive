# frozen_string_literal: true

module Auth
  class RedeemAccessLink
    def initialize(users:, access_links:, sessions:)
      @users = users
      @access_links = access_links
      @sessions = sessions
    end

    def call(raw_token:)
      user_id = @access_links.find_user_id_by_raw_token(raw_token)
      user = user_id && @users.find_by_id(user_id)
      raise UnauthorizedError, "Invalid access link" unless user

      session = @sessions.create_persistent(user_id: user.id)
      SessionResult.new(user:, raw_token: session[:raw_token])
    end
  end
end
