class AuthMailer < ApplicationMailer
  def email_verification(email:, name:, raw_token:)
    @name = name
    @url = verification_url(raw_token)
    mail(to: email, subject: "Verify your upLive email")
  end

  def password_reset(email:, name:, raw_token:)
    @name = name
    @url = reset_url(raw_token)
    mail(to: email, subject: "Reset your upLive password")
  end

  private

  def web_origin
    ENV.fetch("WEB_ORIGIN", "http://localhost:5173")
  end

  def verification_url(raw_token)
    "#{web_origin}/verify-email?token=#{CGI.escape(raw_token)}"
  end

  def reset_url(raw_token)
    "#{web_origin}/reset-password?token=#{CGI.escape(raw_token)}"
  end
end
