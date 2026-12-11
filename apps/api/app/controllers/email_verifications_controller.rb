class EmailVerificationsController < ApplicationController
  def initialize(
    verify_email: ::AuthComposition.verify_email,
    resend_email_verification: ::AuthComposition.resend_email_verification
  )
    @verify_email = verify_email
    @resend_email_verification = resend_email_verification
    super()
  end

  def create
    user = @verify_email.call(raw_token: params.require(:token))
    render json: user
  end

  def resend
    user = require_authentication!
    render json: @resend_email_verification.call(user_id: user.id)
  end
end
