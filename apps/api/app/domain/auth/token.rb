# frozen_string_literal: true

require "digest"
require "securerandom"

module Auth
  module Token
    module_function

    def generate
      SecureRandom.urlsafe_base64(32)
    end

    def digest(raw)
      Digest::SHA256.hexdigest(raw)
    end
  end
end
