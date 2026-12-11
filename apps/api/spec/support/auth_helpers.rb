# frozen_string_literal: true

module AuthHelpers
  def create_user!(name: "Ada Lovelace", email: "ada@example.com", password: "password1", verified: true)
    User.create!(
      name:,
      email:,
      password:,
      email_verified_at: verified ? Time.current : nil
    )
  end

  def sign_in_user!(user)
    raw = Auth::Token.generate
    Session.create!(
      user:,
      token_digest: Auth::Token.digest(raw),
      expires_at: 1.day.from_now
    )
    cookies[AuthenticatesRequests::SESSION_COOKIE] = raw
    raw
  end
end

RSpec.configure do |config|
  config.include AuthHelpers, type: :request
end
