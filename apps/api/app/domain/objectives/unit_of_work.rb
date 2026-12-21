# frozen_string_literal: true

module Objectives
  module UnitOfWork
    def call
      raise NotImplementedError, "#{self.class}#call"
    end
  end
end
