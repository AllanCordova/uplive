# frozen_string_literal: true

module Auth
  class ForbiddenError < StandardError
    def initialize(message = "Email verification required")
      super
    end
  end
end
