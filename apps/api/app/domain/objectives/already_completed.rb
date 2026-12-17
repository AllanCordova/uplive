# frozen_string_literal: true

module Objectives
  class AlreadyCompleted < StandardError
    def initialize(message = "Objectives are already set")
      super(message)
    end
  end
end
