class PasswordResetsController < ApplicationController
  def initialize(
    request_password_reset: ::AuthComposition.request_password_reset,
    reset_password: ::AuthComposition.reset_password
  )
    @request_password_reset = request_password_reset
    @reset_password = reset_password
    super()
  end

  def create
    message = @request_password_reset.call(email: params.require(:email))
    render json: { message: }
  end

  def update
    user = @reset_password.call(**reset_params)
    clear_session_cookie
    render json: user
  end

  private

  def reset_params
    raw = params.permit(:token, :password, :password_confirmation).to_h.symbolize_keys
    {
      raw_token: raw.fetch(:token),
      password: raw.fetch(:password),
      password_confirmation: raw.fetch(:password_confirmation)
    }
  end
end

