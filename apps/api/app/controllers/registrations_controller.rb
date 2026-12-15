class RegistrationsController < ApplicationController
  def initialize(sign_up: ::AuthComposition.sign_up)
    @sign_up = sign_up
    super()
  end

  def create
    result = @sign_up.call(**registration_params)
    set_session_cookie(result.raw_token)
    render json: result.user, status: :created
  end

  private

  def registration_params
    params.require(:user).permit(
      :name,
      :email,
      :password,
      :password_confirmation
    ).to_h.symbolize_keys
  end
end
