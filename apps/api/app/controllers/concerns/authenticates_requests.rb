# frozen_string_literal: true

module AuthenticatesRequests
  extend ActiveSupport::Concern

  SESSION_COOKIE = "uplive_session"

  included do
    rescue_from ::Auth::UnauthorizedError do |error|
      render json: { error: error.message }, status: :unauthorized
    end

    rescue_from ::Auth::ForbiddenError do |error|
      render json: { error: error.message }, status: :forbidden
    end

    rescue_from ::Auth::ValidationError do |error|
      render json: { errors: error.messages }, status: :unprocessable_content
    end
  end

  private

  def session_token
    cookies[SESSION_COOKIE]
  end

  def current_user
    @current_user ||= begin
      user = ::AuthComposition.show_current_user.call(raw_token: session_token)
      refresh_persistent_session_cookie!
      user
    end
  end

  def require_authentication!
    current_user
  end

  def require_verified_email!
    user = require_authentication!
    raise ::Auth::ForbiddenError unless user.email_verified

    user
  end

  def require_teacher!
    user = require_verified_email!
    raise ::Auth::ForbiddenError, "Teacher permission required" unless user.teacher?

    user
  end

  def set_session_cookie(raw_token)
    cookies[SESSION_COOKIE] = session_cookie(raw_token)
  end

  def set_persistent_session_cookie(raw_token)
    cookies[SESSION_COOKIE] = session_cookie(raw_token).merge(
      expires: Auth::ActiveRecordSessionRepository::PERSISTENT_TTL.from_now
    )
  end

  def refresh_persistent_session_cookie!
    return if session_token.blank?
    return unless ::AuthComposition.sessions.persistent?(session_token)

    set_persistent_session_cookie(session_token)
  end

  def session_cookie(raw_token)
    {
      value: raw_token,
      httponly: true,
      same_site: :lax,
      secure: Rails.env.production?,
      path: "/"
    }
  end

  def clear_session_cookie
    cookies.delete(SESSION_COOKIE, path: "/")
  end

  def enforce_allowed_origin!
    return if request.get? || request.head? || request.options?

    origin = request.headers["Origin"].presence || referer_origin
    allowed = ENV.fetch("WEB_ORIGIN", "http://localhost:5173")
    return if origin.blank? && Rails.env.test?
    return if origin == allowed

    render json: { error: "Forbidden origin" }, status: :forbidden
  end

  def referer_origin
    referer = request.headers["Referer"]
    return nil if referer.blank?

    uri = URI.parse(referer)
    "#{uri.scheme}://#{uri.host}#{":#{uri.port}" if uri.port && ![ 80, 443 ].include?(uri.port)}"
  rescue URI::InvalidURIError
    nil
  end
end
