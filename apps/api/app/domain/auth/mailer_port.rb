# frozen_string_literal: true

module Auth
  module MailerPort
    def send_email_verification(email:, name:, raw_token:)
      raise NotImplementedError, "#{self.class}#send_email_verification"
    end

    def send_password_reset(email:, name:, raw_token:)
      raise NotImplementedError, "#{self.class}#send_password_reset"
    end
  end
end
