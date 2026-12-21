# frozen_string_literal: true

module AuthComposition
  module_function

  def users
    Auth::ActiveRecordUserRepository.new
  end

  def sessions
    Auth::ActiveRecordSessionRepository.new
  end

  def mailer
    Auth::ActionMailerAdapter.new
  end

  def sign_up
    Auth::SignUp.new(users:, sessions:, mailer:)
  end

  def sign_in
    Auth::SignIn.new(users:, sessions:)
  end

  def sign_out
    Auth::SignOut.new(sessions:)
  end

  def show_current_user
    Auth::ShowCurrentUser.new(sessions:)
  end

  def verify_email
    Auth::VerifyEmail.new(users:)
  end

  def resend_email_verification
    Auth::ResendEmailVerification.new(users:, mailer:)
  end

  def request_password_reset
    Auth::RequestPasswordReset.new(users:, mailer:)
  end

  def reset_password
    Auth::ResetPassword.new(users:, sessions:)
  end

  def change_password
    Auth::ChangePassword.new(users:, sessions:)
  end

  def delete_account
    Auth::DeleteAccount.new(users:, sessions:)
  end

  def update_account
    Auth::UpdateAccount.new(users:, mailer:)
  end
end
