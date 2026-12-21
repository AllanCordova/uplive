# frozen_string_literal: true

module Teacher
  class NotFoundError < StandardError
    def initialize(message = "User not found")
      super
    end
  end
end
