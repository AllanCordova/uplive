# frozen_string_literal: true

module Nutrition
  class ValidationError < StandardError
    attr_reader :messages

    def initialize(messages)
      @messages = Array(messages)
      super(@messages.join(", "))
    end
  end
end
