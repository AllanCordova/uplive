# frozen_string_literal: true

module Auth
  class UnauthorizedError < StandardError
    def initialize(message = "Unauthorized")
      super
    end
  end
end
