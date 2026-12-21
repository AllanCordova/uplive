class SessionsController < ApplicationController
  def initialize(
    sign_in: ::AuthComposition.sign_in,
    sign_out: ::AuthComposition.sign_out,
    show_current_user: ::AuthComposition.show_current_user
  )
    @sign_in = sign_in
    @sign_out = sign_out
    @show_current_user = show_current_user
    super()
  end

  def create
    result = @sign_in.call(**session_params)
    set_session_cookie(result.raw_token)
    render json: result.user
  end

  def destroy
    @sign_out.call(raw_token: session_token)
    clear_session_cookie
    head :no_content
  end

  def me
    user = @show_current_user.call(raw_token: session_token)
    refresh_persistent_session_cookie!
    render json: user
  end

  private

  def session_params
    params.require(:session).permit(:email, :password).to_h.symbolize_keys
  end
end
