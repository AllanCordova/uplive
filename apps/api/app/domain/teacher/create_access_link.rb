# frozen_string_literal: true

module Teacher
  class CreateAccessLink
    def initialize(users:, access_links:, web_origin:)
      @users = users
      @access_links = access_links
      @web_origin = web_origin
    end

    def call(user_id)
      raise NotFoundError unless @users.find_by_id(user_id)

      raw = @access_links.replace_for_user(user_id:)
      { url: "#{@web_origin}/access/#{raw}" }
    end
  end
end
