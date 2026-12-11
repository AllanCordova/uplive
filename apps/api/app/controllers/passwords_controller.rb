class PasswordsController < ApplicationController
  def initialize(change_password: ::AuthComposition.change_password)
    @change_password = change_password
    super()
  end

  def update
    user = require_authentication!
    updated = @change_password.call(
      user_id: user.id,
      **password_params
    )
    clear_session_cookie
    render json: updated
  end

  private

  def password_params
    params.require(:password).permit(
      :current_password,
      :password,
      :password_confirmation
    ).to_h.symbolize_keys
  end
end
