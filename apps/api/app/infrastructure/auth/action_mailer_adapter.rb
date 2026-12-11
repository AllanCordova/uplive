# frozen_string_literal: true

module Auth
  class ActionMailerAdapter
    include MailerPort

    def send_email_verification(email:, name:, raw_token:)
      AuthMailer.email_verification(email:, name:, raw_token:).deliver_now
    end

    def send_password_reset(email:, name:, raw_token:)
      AuthMailer.password_reset(email:, name:, raw_token:).deliver_now
    end
  end
end
