# frozen_string_literal: true

module Performance
  class ValidationError < StandardError
    attr_reader :messages

    def initialize(messages)
      @messages = Array(messages)
      super(@messages.join(", "))
    end
  end
end
